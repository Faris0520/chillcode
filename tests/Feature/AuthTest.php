<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_creates_learner_and_redirects_to_learn(): void
    {
        $response = $this->post('/register', [
            'name' => 'Budi Learner',
            'email' => 'budi@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $this->assertAuthenticated();
        $response->assertRedirect(route('learn', absolute: false));

        $user = User::where('email', 'budi@example.com')->first();
        $this->assertNotNull($user);
        $this->assertEquals(UserRole::Learner, $user->role);
        $this->assertTrue($user->isLearner());
        $this->assertFalse($user->isAdmin());
        $this->assertFalse($user->canAccessPanel());
    }

    public function test_registration_fails_with_duplicate_email(): void
    {
        User::factory()->create(['email' => 'budi@example.com']);

        $response = $this->post('/register', [
            'name' => 'Another Budi',
            'email' => 'budi@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response->assertSessionHasErrors(['email']);
        $this->assertGuest();
    }

    public function test_registration_fails_when_password_under_8_characters(): void
    {
        $response = $this->post('/register', [
            'name' => 'Shorty',
            'email' => 'shorty@example.com',
            'password' => '1234567',
            'password_confirmation' => '1234567',
        ]);

        $response->assertSessionHasErrors(['password']);
        $this->assertGuest();
    }

    public function test_learner_can_login_and_redirects_to_learn(): void
    {
        $learner = User::factory()->learner()->create([
            'email' => 'learner@example.com',
            'password' => 'secret123',
        ]);

        $response = $this->post('/login', [
            'email' => 'learner@example.com',
            'password' => 'secret123',
        ]);

        $this->assertAuthenticatedAs($learner);
        $response->assertRedirect(route('learn', absolute: false));
    }

    public function test_admin_can_login_and_redirects_to_admin(): void
    {
        $admin = User::factory()->admin()->create([
            'email' => 'admin@example.com',
            'password' => 'secret123',
        ]);

        $response = $this->post('/login', [
            'email' => 'admin@example.com',
            'password' => 'secret123',
        ]);

        $this->assertAuthenticatedAs($admin);
        $response->assertRedirect('/admin');
    }

    public function test_learner_is_forbidden_from_admin_route(): void
    {
        $learner = User::factory()->learner()->create();

        $response = $this->actingAs($learner)->get('/admin');

        $response->assertForbidden();
    }

    public function test_admin_is_redirected_to_admin_when_accessing_learner_routes(): void
    {
        $admin = User::factory()->admin()->create();

        $response = $this->actingAs($admin)->get('/learn');

        $response->assertRedirect('/admin');
    }

    public function test_guest_is_redirected_to_login_when_accessing_protected_learner_routes(): void
    {
        $response = $this->get('/learn');

        $response->assertRedirect('/login');
    }

    public function test_guest_is_redirected_to_login_when_accessing_admin_routes(): void
    {
        $response = $this->get('/admin');

        $response->assertRedirect('/login');
    }

    public function test_user_can_logout(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->post('/logout');

        $this->assertGuest();
        $response->assertRedirect('/');
    }
}
