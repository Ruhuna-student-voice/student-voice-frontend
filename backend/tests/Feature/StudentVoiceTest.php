<?php

namespace Tests\Feature;

use App\Mail\StudentUpdateMail;
use App\Models\OfficerComplaint;
use App\Models\Student;
use App\Models\User;
use App\Services\Voice;
use Database\Seeders\CommitteeSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class StudentVoiceTest extends TestCase
{
    use RefreshDatabase;

    public function test_advanced_routes_and_assignment(): void
    {
        $deputy = User::factory()->create(['role' => 'deputy_proctor']);
        Voice::save('leastBusy', true);
        $t = $this->student->createToken('submit', ['submit'])->plainTextToken;
        $this->asUser($t)->postJson('/api/voice/assist', ['text' => 'no water in hostel', 'mode' => 'analyse'])->assertOk()->assertJsonPath('category', 'Hostel')->assertJsonPath('priority', 'High');
        $a = $this->asUser($t)->postJson('/api/complaints', ['type' => 'complaint', 'category' => 'Hostel', 'subject' => 'Water', 'description' => 'No water in hostel. Water pipes broke yesterday. Please fix this issue.'])->assertCreated();
        $this->assertStringStartsWith('%PDF', base64_decode($a['pdf']));
        $this->postJson('/api/voice/qr', ['token' => substr($a['track'], -48)])->assertExactJson(['reference' => $a['reference']]);
        $case = OfficerComplaint::first();
        $this->assertEquals($deputy->id, $case->assigned_deputy_proctor_id);
        $officer = $this->staff('dcsc');
        $this->asUser($officer)->getJson('/api/voice/insight/'.$case->id)->assertOk()->assertJsonCount(3, 'bullets');
        $this->asUser($officer)->getJson('/api/voice/admin')->assertForbidden();
        $this->asUser($officer)->getJson('/api/voice/desk')->assertOk()->assertJsonCount(1, 'cases');
        $case->update(['due_date' => today()->subDays(2)->toDateString()]);
        Voice::sweep();
        Voice::sweep();
        $this->assertEquals('Escalated', $case->fresh()->status);
        $this->assertEquals(1, $case->histories()->where('new_status', 'Escalated')->count());
        $this->asUser($this->staff('dean'))->getJson('/api/voice/analytics?from=2020-01-01&to=2099-01-01')->assertOk()->assertJsonPath('total', 1);
    }

    public function test_admin_challenge_and_isolation(): void
    {
        $u = User::factory()->create(['role' => 'super_admin']);
        $login = ['email' => $u->email, 'password' => 'password'];
        $this->postJson('/api/staff/login', $login)->assertJsonPath('challenge', true);
        $login['code'] = $this->code();
        $t = $this->postJson('/api/staff/login', $login)->assertOk()->json('token');
        $this->asUser($t)->getJson('/api/voice/admin')->assertOk();
        $this->asUser($t)->getJson('/api/voice/desk')->assertForbidden();
        $this->asUser($t)->getJson('/api/officer/complaints')->assertForbidden();
        $this->asUser($t)->postJson('/api/voice/settings', ['days' => 9, 'locations' => 'Library', 'categories' => 'Exam'])->assertOk();
        $this->asUser($t)->postJson('/api/voice/staff', ['email' => 'demo@example.test', 'name' => 'Demo', 'role' => 'dcsc', 'password' => 'test only secret'])->assertOk();
    }

    private Student $student;

    private array $details = ['reg_no' => 'SC/2023/12345', 'full_name' => 'Test Student', 'phone' => '0712345678', 'email' => 'student@example.test'];

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
        $this->seed(CommitteeSeeder::class);
        $this->student = Student::create($this->details);
    }

    private function code(): string
    {
        $mail = Mail::getSymfonyTransport()->messages()->last()->getOriginalMessage();
        preg_match('/code is (\d{6})/', $mail->getTextBody(), $match);

        return $match[1];
    }

    private function asUser($token)
    {
        auth()->forgetGuards();

        return $this->withToken($token);
    }

    private function staff(string $role): string
    {
        $user = User::factory()->create(['role' => $role]);

        return $this->asUser('')->postJson('/api/staff/login', [
            'email' => $user->email, 'password' => 'password',
        ])->assertOk()->assertJsonPath('user.role', $role)->json('token');
    }

    public function test_full_case_lifecycle(): void
    {
        $this->postJson('/api/verify/send', $this->details)->assertOk();
        $code = ['reg_no' => $this->student->reg_no, 'code' => $this->code()];
        $submit = $this->postJson('/api/verify/check', $code)->assertOk()->json('token');
        $this->postJson('/api/verify/check', $code)->assertUnprocessable();
        $payload = ['type' => 'complaint', 'subject' => 'Library', 'description' => 'Opening hours'];
        $ref = $this->asUser($submit)->postJson('/api/complaints', $payload + [
            'files' => [UploadedFile::fake()->create('proof.pdf', 20, 'application/pdf')],
        ])->assertCreated()->json('reference');
        $this->assertNotEmpty($ref);
        $this->assertCount(3, Mail::getSymfonyTransport()->messages());
        $this->assertCount(1, Mail::getSymfonyTransport()->messages()->last()->getOriginalMessage()->getAttachments());
        $this->asUser($submit)->postJson('/api/complaints', $payload)->assertUnauthorized();
        $case = OfficerComplaint::sole();
        $studentRoute = '/api/tracking/'.$ref;
        $officerRoute = '/api/officer/complaints/'.$case->id;
        $lookup = ['reference' => $ref, 'email' => $this->student->email];
        $this->postJson('/api/tracking/send', $lookup)->assertOk();
        $track = $this->postJson('/api/tracking/check', $lookup + ['code' => $this->code()])->assertOk()->json('token');
        $this->asUser($track)->getJson($studentRoute)->assertOk()->assertJsonPath('status', 'Submitted');
        $this->asUser($track)->postJson('/api/complaints', $payload)->assertForbidden();
        $this->asUser($track)->getJson($officerRoute)->assertForbidden();
        $this->asUser($track)->postJson($studentRoute.'/actions', ['action' => 'reply', 'text' => 'Please review'])->assertOk();
        $this->asUser($track)->postJson($studentRoute.'/actions', ['action' => 'reopening', 'text' => 'Early'])->assertConflict();
        $dcsc = $this->staff('dcsc');
        $chair = $this->staff('chairperson');
        $proctor = $this->staff('deputy_proctor');
        $dean = $this->staff('dean');
        $this->asUser($chair)->getJson($officerRoute)->assertNotFound();
        $this->asUser($chair)->getJson('/api/officer/complaints')->assertJsonCount(0, 'cases');
        $this->asUser($chair)->getJson($officerRoute.'/files/'.$case->files->sole()->id)->assertNotFound();
        $this->asUser($dcsc)->getJson('/api/officer/complaints')->assertOk()->assertJsonCount(1, 'cases');
        $this->asUser($dcsc)->getJson($officerRoute)->assertOk()->assertJsonPath('history.0.student_message', 'Please review');
        $this->asUser($dcsc)->get($officerRoute.'/files/'.$case->files->sole()->id)->assertOk();
        $this->asUser($dcsc)->postJson($officerRoute.'/notes', ['note' => 'Confidential note'])->assertCreated();
        $this->asUser($dcsc)->patchJson($officerRoute.'/assignment', ['proctor_id' => User::whereRole('deputy_proctor')->sole()->id])->assertOk();
        $this->asUser($proctor)->getJson('/api/deputy-proctor/cases')->assertOk()->assertJsonCount(1, 'data');
        $this->asUser($dean)->getJson('/api/dean/cases/'.$case->id.'/files/'.$case->files->sole()->id)->assertNotFound();
        Mail::fake();
        $this->asUser($dcsc)->patchJson($officerRoute.'/status', ['status' => 'Escalated', 'student_message' => 'Reviewing', 'reason' => 'Private reason'])->assertOk();
        Mail::assertSent(StudentUpdateMail::class, fn ($mail) => $mail->hasTo($this->student->email));
        $this->asUser($dcsc)->patchJson($officerRoute.'/status', ['status' => 'Closed'])->assertConflict();
        $this->asUser($dean)->getJson('/api/dean/cases/'.$case->id.'/files/'.$case->files->sole()->id)->assertOk();
        $this->asUser($dean)->postJson('/api/dean/decisions/'.$case->id, [
            'decision' => 'Upheld', 'rationale' => 'Private rationale', 'outcome' => 'Extended hours',
        ])->assertCreated();
        $this->asUser($track)->getJson($studentRoute)->assertOk()->assertJsonPath('status', 'Resolved')
            ->assertSee('Extended hours')->assertDontSee('Private')->assertDontSee('Confidential');
        $this->asUser($track)->postJson($studentRoute.'/actions', ['action' => 'feedback', 'ratings' => [5, 4, 3], 'text' => 'Thanks'])->assertOk();
        $this->asUser($track)->postJson($studentRoute.'/actions', ['action' => 'reopening', 'text' => 'New evidence'])->assertJsonPath('status', 'Reopened');
        $this->asUser($track)->deleteJson($studentRoute)->assertNoContent();
        $this->asUser($track)->getJson($studentRoute)->assertUnauthorized();
    }

    public function test_staff_messages_reports_and_profile(): void
    {
        $chair = $this->staff('chairperson');
        $dcsc = $this->staff('dcsc');
        $contact = User::whereRole('dcsc')->sole();
        $this->asUser($chair)->postJson('/api/officer/messages', ['contact_id' => $contact->id, 'body' => 'Hello'])->assertCreated();
        $this->asUser($dcsc)->getJson('/api/officer/messages/unread-count')->assertJsonPath('count', 1);
        $this->asUser($dcsc)->getJson('/api/officer/messages')->assertJsonPath('data.messages.0.body', 'Hello');
        $this->asUser($dcsc)->getJson('/api/officer/messages/unread-count')->assertJsonPath('count', 0);
        $this->asUser($dcsc)->putJson('/api/officer/profile', ['name' => 'Updated Name'])->assertJsonPath('data.name', 'Updated Name');
        $this->asUser($chair)->getJson('/api/officer/reports?from=2026-01-01')->assertOk();
        $this->asUser($chair)->get('/api/officer/reports/pdf')->assertOk()->assertHeader('Content-Type', 'application/pdf');
    }

    public function test_code_expiry_and_limits(): void
    {
        $this->postJson('/api/verify/send', $this->details)->assertOk();
        $code = $this->code();
        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/verify/check', ['reg_no' => $this->student->reg_no, 'code' => '000000'])->assertUnprocessable();
        }
        $this->postJson('/api/verify/check', ['reg_no' => $this->student->reg_no, 'code' => $code])->assertUnprocessable();
        $this->postJson('/api/verify/send', $this->details)->assertOk();
        $code = $this->code();
        $this->travel(11)->minutes();
        $this->postJson('/api/verify/check', ['reg_no' => $this->student->reg_no, 'code' => $code])->assertUnprocessable();
    }

    public function test_tracking_is_limited_to_one_reference_and_grievances_are_private(): void
    {
        $case = $this->student->complaints()->create(['reference' => 'FOS-G-2026-0001', 'type' => 'grievance', 'subject' => 'First', 'description' => 'Test']);
        $other = $this->student->complaints()->create(['reference' => 'FOS-G-2026-0002', 'type' => 'grievance', 'subject' => 'Second', 'description' => 'Test']);
        $this->postJson('/api/tracking/recover', ['email' => 'unknown@example.test'])->assertOk();
        $this->assertCount(0, Mail::getSymfonyTransport()->messages());
        $this->postJson('/api/tracking/recover', ['email' => $this->student->email])->assertOk()->assertDontSee($case->reference);
        $this->assertStringContainsString($case->reference, Mail::getSymfonyTransport()->messages()->last()->getOriginalMessage()->getTextBody());
        $lookup = ['reference' => $case->reference, 'email' => $this->student->email];
        $this->postJson('/api/tracking/send', $lookup)->assertOk();
        $code = $this->code();
        $this->postJson('/api/verify/check', ['reg_no' => $this->student->reg_no, 'code' => $code])->assertUnprocessable();
        $track = $this->postJson('/api/tracking/check', $lookup + ['code' => $code])->assertOk()->json('token');
        $this->asUser($track)->getJson('/api/tracking/'.$other->reference)->assertForbidden();
        $this->asUser($track)->postJson('/api/tracking/'.$case->reference.'/actions', [
            'action' => 'reply', 'files' => [UploadedFile::fake()->create('proof.pdf', 20, 'application/pdf')],
        ])->assertOk()->assertJsonPath('events.0.files.0', 'proof.pdf');
        $chair = $this->staff('chairperson');
        $dcsc = $this->staff('dcsc');
        $this->asUser($chair)->getJson('/api/officer/complaints?sort=due')->assertJsonCount(2, 'cases');
        $this->asUser($chair)->getJson('/api/officer/reports')->assertJsonPath('data.stats.0.value', 2);
        $this->asUser($dcsc)->getJson('/api/officer/reports')->assertJsonPath('data.stats.0.value', 0);
        $this->asUser($dcsc)->patchJson('/api/officer/complaints/'.$case->id.'/priority', ['priority' => 'High'])->assertNotFound();
        $this->travel(31)->minutes();
        $this->asUser($track)->getJson('/api/tracking/'.$case->reference)->assertUnauthorized();
    }
}
