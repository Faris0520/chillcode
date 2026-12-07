<?php

namespace Tests\Feature\Auth;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RegistrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_screen_can_be_rendered()
    {
        $response = $this->get('/register');

        $response->assertStatus(200);
    }

    public function test_new_users_can_register()
    {
        $response = $this->post('/register', [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
        ]);

        $this->assertAuthenticated();
        $response->assertRedirect(route('learn', absolute: false));

        $user = User::where('email', 'test@example.com')->first();
        $this->assertNotNull($user);
        $this->assertEquals(UserRole::Learner, $user->role);
        $this->assertTrue($user->isLearner());
    }

    public function test_registration_fails_if_required_fields_are_missing()
    {
        $response = $this->post('/register', [
            'name' => '',
            'email' => '',
            'password' => '',
            'password_confirmation' => '',
        ]);

        $response->assertSessionHasErrors(['name', 'email', 'password', 'password_confirmation']);
        $this->assertGuest();
    }

    public function test_registration_fails_if_email_is_already_registered()
    {
        User::factory()->create(['email' => 'duplicate@example.com']);

        $response = $this->post('/register', [
            'name' => 'Test User',
            'email' => 'duplicate@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
        ]);

        $response->assertSessionHasErrors([
            'email' => 'Email ini sudah terdaftar. Masuk dengan email itu, atau pakai email lain.',
        ]);
        $this->assertGuest();
    }

    public function test_registration_stores_a_mixed_case_email_in_lowercase()
    {
        $response = $this->post('/register', [
            'name' => 'Sari',
            'email' => 'Sari@Example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
        ]);

        $this->assertAuthenticated();
        $response->assertRedirect(route('learn', absolute: false));
        $this->assertDatabaseHas('users', ['email' => 'sari@example.com']);
    }

    public function test_registration_fails_when_the_password_confirmation_does_not_match()
    {
        $response = $this->post('/register', [
            'name' => 'Sari',
            'email' => 'sari@example.com',
            'password' => 'password',
            'password_confirmation' => 'password2',
        ]);

        $response->assertSessionHasErrors([
            'password_confirmation' => 'Kata sandi dan ulangannya belum sama.',
        ]);
        $this->assertGuest();
    }

    public function test_registration_fails_if_password_is_less_than_8_characters()
    {
        $response = $this->post('/register', [
            'name' => 'Test User',
            'email' => 'shortpass@example.com',
            'password' => '1234567',
            'password_confirmation' => '1234567',
        ]);

        $response->assertSessionHasErrors(['password']);
        $this->assertGuest();
    }

    public function test_registration_fails_if_name_exceeds_100_characters()
    {
        $response = $this->post('/register', [
            'name' => str_repeat('a', 101),
            'email' => 'toolong@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
        ]);

        $response->assertSessionHasErrors(['name']);
        $this->assertGuest();
    }
}
