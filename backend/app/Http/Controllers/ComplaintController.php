<?php

namespace App\Http\Controllers;

use App\Models\Committee;
use App\Models\Student;
use App\Services\Voice;
use BaconQrCode\Renderer\Image\SvgImageBackEnd;
use BaconQrCode\Renderer\ImageRenderer;
use BaconQrCode\Renderer\RendererStyle\RendererStyle;
use BaconQrCode\Writer;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\Rule;

class ComplaintController extends Controller
{
    public const FILE_RULES = ['file', 'mimes:jpg,jpeg,png,pdf,doc,docx,mp4,mov,webm,avi', 'max:5120'];

    public static function storeEvidence($case, Request $request): array
    {
        $names = [];
        foreach ($request->file('files', []) as $file) {
            $path = $file->store("complaints/{$case->id}", 'local');
            abort_unless($path, 503, 'Evidence storage unavailable.');
            $names[] = $file->getClientOriginalName();
            $case->files()->create([
                'path' => $path, 'original_name' => $file->getClientOriginalName(),
                'mime' => $file->getMimeType(), 'size' => $file->getSize(),
            ]);
        }

        return $names;
    }

    // saves a new complaint or grievance
    public function store(Request $request)
    {
        $student = $request->user();
        abort_unless($student instanceof Student && $student->tokenCan('submit'), 403);
        // 1. check the data sent from the frontend
        $data = $request->validate([
            'type' => ['required', 'in:complaint,grievance'],
            'subject' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string', 'max:5000'],
            'files' => ['nullable', 'array', 'max:5'],                              // max 5 files
            'files.*' => [...self::FILE_RULES, 'max:'.(1024 * Voice::settings()['upload'])],
            'category' => ['nullable', Rule::in(explode(',', Voice::settings()['categories']))],
            'location' => ['nullable', Rule::in(explode(',', Voice::settings()['locations']))],
        ]);

        // 3. find the committee for this type (grievance or complaint)
        $committee = Committee::where('type', $data['type'])->firstOrFail();

        // 4. save everything together (if one step fails, nothing is saved)
        $token = bin2hex(random_bytes(24));
        $complaint = DB::transaction(function () use ($token, $data, $student, $committee, $request) {

            abort_unless($student->tokens()->whereKey($student->currentAccessToken()->id)->delete() === 1, 403);
            // save the case in the complaints table
            $case = $student->complaints()->create([
                'status' => 'Submitted',
                'type' => $data['type'],
                'subject' => $data['subject'],
                'description' => $data['description'],
                'committee_id' => $committee->id,
            ]);

            // make the reference number, example: FOS-C-2026-0001
            $letter = $data['type'] === 'complaint' ? 'C' : 'G';
            $case->update([
                'reference' => sprintf('FOS-%s-%d-%04d', $letter, now()->year, $case->id),
            ]);

            Voice::route($case, $data, $token);
            self::storeEvidence($case, $request);

            return $case;
        });

        // 5. send emails (if email fails, we only write it in the log, the case is already saved)
        try {
            // email to the committee
            Mail::raw(
                "New {$complaint->type} received.\n\n".
                "Reference: {$complaint->reference}\n".
                'Sign in to view this case.',
                fn ($m) => $m->to($committee->email)
                    ->subject("[{$complaint->reference}] New {$complaint->type}")
            );

        } catch (\Throwable $e) {
            report($e);
        }
        try {
            $url = rtrim(config('app.url'), '/').'/track#t='.$token;
            $qr = 'data:image/svg+xml;base64,'.base64_encode((new Writer(new ImageRenderer(new RendererStyle(220), new SvgImageBackEnd)))->writeString($url));
            $complaint->load('files');
            $pdf = Pdf::loadView('pdf.complaint-receipt', [
                'qr' => $qr, 'complaint' => $complaint,
                'student' => $student,
                'committee' => $committee,
            ]);

            $receipt = base64_encode($pdf->output());
            // confirmation email to the student, with the PDF attached
            Mail::raw(
                "Your {$complaint->type} was submitted.\n".
                "Reference number: {$complaint->reference}\n".
                "It has been sent to the {$committee->name}.\n\n".
                "Use Track a case with this reference and your verified email.\n".
                'A PDF copy of your submission is attached.',
                fn ($m) => $m->to($student->email)
                    ->subject("Confirmation of your {$complaint->type}")
                    ->attachData($pdf->output(), "{$complaint->reference}.pdf", [
                        'mime' => 'application/pdf',
                    ])
            );
        } catch (\Throwable $e) {
            Log::error('Case email failed: '.$e->getMessage());
        }

        // 6. send the reference number back to the frontend
        return response()->json(['reference' => $complaint->reference, 'pdf' => $receipt ?? null, 'qr' => $qr ?? null, 'track' => '/track#t='.$token], 201);
    }
}
