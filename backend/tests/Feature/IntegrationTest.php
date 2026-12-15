<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\CommitteeSeeder;
use Database\Seeders\DeanProctorDemoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class IntegrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_staff_portal_routes_are_isolated(): void
    {
        $this->getJson('/api/dean/overview')->assertUnauthorized();
        $user = User::factory()->create(['role' => 'dean']);
        $token = $this->postJson('/api/staff/login', [
            'email' => $user->email,
            'password' => 'password',
        ])->assertOk()->json('token');
        $this->withToken($token)->getJson('/api/dean/overview')->assertOk();
        $this->withToken($token)->getJson('/api/deputy-proctor/overview')->assertForbidden();
        $this->withToken($token)->postJson('/api/staff/logout')->assertSuccessful();
        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_student_and_officer_routes_are_registered(): void
    {
        $this->postJson('/api/verify/send')->assertUnprocessable();
        $this->postJson('/api/complaints')->assertUnauthorized();
        $this->getJson('/api/officer/complaints?type=complaint')->assertUnauthorized();
    }

    public function test_proctor_can_view_assigned_demo_cases(): void
    {
        User::factory()->create(['role' => 'deputy_proctor', 'email' => 'proctor@example.test']);
        $this->seed(CommitteeSeeder::class);
        $this->seed(DeanProctorDemoSeeder::class);
        $token = $this->postJson('/api/staff/login', [
            'email' => 'proctor@example.test',
            'password' => 'password',
        ])->assertOk()->json('token');
        $this->withToken($token)->getJson('/api/deputy-proctor/cases')->assertOk()
            ->assertJsonCount(3, 'data');
    }
}
