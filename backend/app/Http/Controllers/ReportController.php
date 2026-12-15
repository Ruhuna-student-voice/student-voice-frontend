<?php
namespace App\Http\Controllers;

use App\Models\OfficerComplaint;
use Illuminate\Http\Request;
use Barryvdh\DomPDF\Facade\Pdf;

class ReportController extends Controller
{
    public function getFilteredCases(Request $request)
    {
        $query = OfficerComplaint::query();

        if ($request->filled('type') && $request->type != 'All') {
            $query->where('type', strtolower($request->type));
        }
        if ($request->filled('status') && $request->status != 'All') {
            $query->where('status', $request->status);
        }
        if ($request->filled('priority') && $request->priority != 'All') {
            $query->where('priority', $request->priority);
        }
        if ($request->filled('from_date')) {
            $query->whereDate('created_at', '>=', $request->from_date);
        }
        if ($request->filled('to_date')) {
            $query->whereDate('created_at', '<=', $request->to_date);
        }

        $cases = $query->orderBy('created_at', 'desc')->get();
        return response()->json($cases);
    }

    public function downloadPdf(Request $request)
    {
        $query = OfficerComplaint::query();

        if ($request->filled('type') && $request->type != 'All') {
            $query->where('type', strtolower($request->type));
        }
        if ($request->filled('status') && $request->status != 'All') {
            $query->where('status', $request->status);
        }
        if ($request->filled('priority') && $request->priority != 'All') {
            $query->where('priority', $request->priority);
        }
        if ($request->filled('from_date')) {
            $query->whereDate('created_at', '>=', $request->from_date);
        }
        if ($request->filled('to_date')) {
            $query->whereDate('created_at', '<=', $request->to_date);
        }

        $cases = $query->orderBy('created_at', 'desc')->get();


        $pdf = Pdf::loadView('pdf.report', ['cases' => $cases]);

        return $pdf->download('Student_Voice_Report_' . date('Y-m-d') . '.pdf');
    }
}