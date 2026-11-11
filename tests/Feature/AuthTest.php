<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Http\Middleware\HandleInertiaRequests;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Testing\TestResponse;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_register_page_renders_the_register_component(): void
    {
        $this->withoutVite();

        $response = $this->get('/register');

        $response->assertOk();
        config(['inertia.testing.page_paths' => [resource_path('js/pages')]]);
        $response->assertInertia(fn (Assert $page) => $page->component('auth/register'));
    }

    public function test_login_page_renders_the_login_component(): void
    {
        $this->withoutVite();

        $response = $this->get('/login');

        $response->assertOk();
        config(['inertia.testing.page_paths' => [resource_path('js/pages')]]);
        $response->assertInertia(fn (Assert $page) => $page->component('auth/login'));
    }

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
        $this->assertSame(UserRole::Learner, $user->role);
        $this->assertTrue($user->isLearner());
        $this->assertFalse($user->isAdmin());
        $this->assertFalse($user->canAccessPanel());
        $this->assertNotSame('password123', $user->password);
        $this->assertTrue(Hash::check('password123', $user->password));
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

    public function test_admin_login_from_inertia_visits_admin_outside_the_inertia_app(): void
    {
        $admin = User::factory()->admin()->create([
            'email' => 'admin@example.com',
            'password' => 'secret123',
        ]);

        $response = $this->withHeaders($this->inertiaHeaders())->post('/login', [
            'email' => 'admin@example.com',
            'password' => 'secret123',
        ]);

        $this->assertAuthenticatedAs($admin);
        $this->assertInertiaLocation($response, '/admin');
    }

    public function test_learner_login_ignores_an_intended_admin_url(): void
    {
        $learner = User::factory()->learner()->create([
            'email' => 'learner@example.com',
            'password' => 'secret123',
        ]);

        $this->get('/admin');

        $response = $this->post('/login', [
            'email' => 'learner@example.com',
            'password' => 'secret123',
        ]);

        $this->assertAuthenticatedAs($learner);
        $response->assertRedirect(route('learn', absolute: false));
    }

    public function test_learner_login_keeps_an_intended_learner_url(): void
    {
        $learner = User::factory()->learner()->create([
            'email' => 'learner@example.com',
            'password' => 'secret123',
        ]);

        $this->get('/profile');

        $response = $this->post('/login', [
            'email' => 'learner@example.com',
            'password' => 'secret123',
        ]);

        $this->assertAuthenticatedAs($learner);
        $response->assertRedirect(route('profile', absolute: false));
    }

    public function test_admin_login_ignores_an_intended_learner_url(): void
    {
        $admin = User::factory()->admin()->create([
            'email' => 'admin@example.com',
            'password' => 'secret123',
        ]);

        $this->get('/learn');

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

    public function test_admin_inertia_visit_to_a_learner_route_leaves_the_inertia_app(): void
    {
        $admin = User::factory()->admin()->create();

        $response = $this->actingAs($admin)
            ->withHeaders($this->inertiaHeaders())
            ->get('/learn');

        $this->assertInertiaLocation($response, '/admin');
    }

    public function test_admin_can_open_the_admin_page(): void
    {
        $admin = User::factory()->admin()->create();

        $response = $this->actingAs($admin)->get('/admin');

        $response->assertOk();
        $response->assertSee('Admin Panel');
    }

    public function test_unknown_admin_path_is_not_reserved(): void
    {
        $admin = User::factory()->admin()->create();

        $response = $this->actingAs($admin)->get('/admin/unknown');

        $response->assertNotFound();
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

    /**
     * @return array<string, string>
     */
    private function inertiaHeaders(): array
    {
        $version = app(HandleInertiaRequests::class)->version(request());

        return [
            'X-Inertia' => 'true',
            'X-Inertia-Version' => (string) $version,
            'X-Requested-With' => 'XMLHttpRequest',
        ];
    }

    private function assertInertiaLocation(TestResponse $response, string $path): void
    {
        $response->assertConflict();

        $location = $response->headers->get('X-Inertia-Location');

        $this->assertIsString($location);
        $this->assertSame($path, parse_url($location, PHP_URL_PATH));
    }
}
