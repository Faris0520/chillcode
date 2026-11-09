<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as HttpResponse;

class AuthenticatedSessionController extends Controller
{
    /**
     * Show the login page.
     */
    public function create(Request $request): Response
    {
        return Inertia::render('auth/login', [
            'canResetPassword' => Route::has('password.request'),
            'status' => $request->session()->get('status'),
        ]);
    }

    /**
     * Handle an incoming authentication request.
     */
    public function store(LoginRequest $request): HttpResponse
    {
        $request->authenticate();

        $request->session()->regenerate();

        $user = $request->user();

        if ($user !== null && $user->isAdmin()) {
            $request->session()->forget('url.intended');

            return Inertia::location(url('/admin'));
        }

        $this->forgetIntendedAdminUrl($request);

        return redirect()->intended(route('learn', absolute: false));
    }

    /**
     * Destroy an authenticated session.
     */
    public function destroy(Request $request): RedirectResponse
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/');
    }

    /**
     * Drop a stored login destination that points at the admin panel.
     */
    private function forgetIntendedAdminUrl(Request $request): void
    {
        $intended = $request->session()->get('url.intended');

        if (is_string($intended) && $this->pathTargetsAdmin($intended)) {
            $request->session()->forget('url.intended');
        }
    }

    /**
     * Determine whether a URL points at the admin panel.
     */
    private function pathTargetsAdmin(string $url): bool
    {
        $path = parse_url($url, PHP_URL_PATH);
        $adminPath = parse_url(url('/admin'), PHP_URL_PATH);

        if (! is_string($path) || ! is_string($adminPath)) {
            return false;
        }

        $path = rtrim($path, '/') ?: '/';
        $adminPath = rtrim($adminPath, '/') ?: '/';

        return $path === $adminPath || str_starts_with($path, $adminPath.'/');
    }
}
