<?php

namespace Tests\Feature;

use App\Models\Badge;
use App\Models\User;
use Database\Seeders\BadgeSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ProfileTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config(['inertia.testing.page_paths' => [resource_path('js/pages')]]);
    }

    public function test_guests_are_redirected_to_login(): void
    {
        $this->get(route('profile'))->assertRedirect(route('login', absolute: false));
    }

    public function test_admins_are_redirected_to_admin_panel(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->get(route('profile'))
            ->assertRedirect('/admin');
    }

    public function test_profile_page_displays_learner_details_stats_and_eight_badges(): void
    {
        $this->seed(BadgeSeeder::class);

        $user = User::factory()->learner()->create([
            'name' => 'Rani',
            'email' => 'rani@chillcode.test',
            'xp' => 245,
            'level' => 3,
            'longest_streak' => 7,
            'daily_goal' => 2,
        ]);

        $firstBadge = Badge::query()->where('code', 'hello_world')->firstOrFail();
        $user->badges()->attach($firstBadge->id, ['earned_at' => now()]);

        $this->actingAs($user)
            ->get(route('profile'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Profile/Edit')
                ->where('profile.name', 'Rani')
                ->where('profile.email', 'rani@chillcode.test')
                ->where('profile.daily_goal', 2)
                ->where('stats.level', 3)
                ->where('stats.xp', 245)
                ->where('stats.longest_streak', 7)
                ->has('badges', 8)
                ->where('badges.0.code', 'hello_world')
                ->where('badges.0.earned', true));
    }

    public function test_learner_can_update_name_and_daily_goal(): void
    {
        $user = User::factory()->learner()->create([
            'name' => 'Rani Lama',
            'daily_goal' => 1,
        ]);

        $this->actingAs($user)
            ->from(route('profile'))
            ->patch(route('profile.update'), [
                'name' => 'Rani Baru',
                'daily_goal' => 4,
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('profile'));

        $user->refresh();

        $this->assertSame('Rani Baru', $user->name);
        $this->assertSame(4, $user->daily_goal);
    }

    public function test_profile_update_rejects_out_of_range_daily_goal(): void
    {
        $user = User::factory()->learner()->create(['daily_goal' => 2]);

        $this->actingAs($user)
            ->from(route('profile'))
            ->patch(route('profile.update'), [
                'name' => 'Rani',
                'daily_goal' => 6,
            ])
            ->assertSessionHasErrors('daily_goal');

        $this->assertSame(2, $user->fresh()->daily_goal);
    }

    public function test_learner_can_update_password_with_correct_current_password(): void
    {
        $user = User::factory()->learner()->create();

        $this->actingAs($user)
            ->from(route('profile'))
            ->put(route('password.update'), [
                'current_password' => 'password',
                'password' => 'new-secure-pass',
                'password_confirmation' => 'new-secure-pass',
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('profile'));

        $this->assertTrue(Hash::check('new-secure-pass', $user->refresh()->password));
    }

    public function test_password_update_rejects_wrong_current_password(): void
    {
        $user = User::factory()->learner()->create();

        $this->actingAs($user)
            ->from(route('profile'))
            ->put(route('password.update'), [
                'current_password' => 'wrong-password',
                'password' => 'new-secure-pass',
                'password_confirmation' => 'new-secure-pass',
            ])
            ->assertSessionHasErrors('current_password')
            ->assertRedirect(route('profile'));

        $this->assertTrue(Hash::check('password', $user->refresh()->password));
    }

    public function test_profile_update_rejects_name_longer_than_100_characters(): void
    {
        $user = User::factory()->learner()->create(['name' => 'Rani']);

        $this->actingAs($user)
            ->from(route('profile'))
            ->patch(route('profile.update'), [
                'name' => str_repeat('a', 101),
                'daily_goal' => 1,
            ])
            ->assertSessionHasErrors('name');

        $this->assertSame('Rani', $user->fresh()->name);
    }
}
