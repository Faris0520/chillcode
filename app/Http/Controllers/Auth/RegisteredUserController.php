<?php

namespace App\Http\Controllers\Auth;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    /**
     * Show the registration page.
     */
    public function create(): Response
    {
        return Inertia::render('auth/register');
    }

    /**
     * Handle an incoming registration request.
     *
     * @throws ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        $request->merge([
            'name' => trim($request->string('name')->toString()),
            'email' => Str::lower(trim($request->string('email')->toString())),
        ]);

        $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:'.User::class],
            'password' => ['required', 'string', 'min:8'],
            'password_confirmation' => ['required', 'string', 'same:password'],
        ], [
            'name.required' => 'Isi nama dulu.',
            'name.max' => 'Nama paling panjang 100 karakter.',
            'email.required' => 'Isi email dulu.',
            'email.email' => 'Tulis email seperti nama@email.com.',
            'email.max' => 'Email paling panjang 255 karakter.',
            'email.unique' => 'Email ini sudah terdaftar. Masuk dengan email itu, atau pakai email lain.',
            'password.required' => 'Buat kata sandi dulu.',
            'password.min' => 'Pakai minimal 8 karakter.',
            'password_confirmation.required' => 'Ulangi kata sandi yang sama.',
            'password_confirmation.same' => 'Kata sandi dan ulangannya belum sama.',
        ]);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => UserRole::Learner,
        ]);

        event(new Registered($user));

        Auth::login($user);

        return redirect(route('learn', absolute: false));
    }
}
