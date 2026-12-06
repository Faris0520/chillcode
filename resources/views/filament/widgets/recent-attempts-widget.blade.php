<x-filament-widgets::widget>
    <x-filament::section
        heading="Aktivitas Terbaru"
        :description="$totalAttempts > 0 ? number_format($totalAttempts).' percobaan selesai tercatat.' : 'Menampilkan 5 percobaan materi terbaru dari learner.'"
    >
        @if ($attempts->isEmpty())
            <x-filament::empty-state
                :contained="false"
                icon="heroicon-o-clock"
                icon-color="gray"
                heading="Belum ada aktivitas belajar"
                description="Daftar percobaan learner muncul otomatis setelah materi diselesaikan."
            />
        @else
            <ul class="space-y-5" role="list">
                @foreach ($attempts as $attempt)
                    <li class="flex items-center gap-3.5">
                        <span
                            class="fi-cc-avatar flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-medium select-none"
                            aria-hidden="true"
                        >
                            {{ $attempt['learner_initials'] }}
                        </span>

                        <div class="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-1">
                            <div class="min-w-0 space-y-1">
                                <a
                                    href="{{ $attempt['learner_url'] }}"
                                    class="fi-cc-fg block truncate text-sm leading-none font-medium underline-offset-2 hover:underline focus-visible:underline"
                                >
                                    {{ $attempt['learner_name'] }}
                                </a>
                                <p class="fi-cc-muted truncate text-xs">
                                    <a
                                        href="{{ $attempt['lesson_url'] }}"
                                        class="underline-offset-2 hover:underline focus-visible:underline"
                                    >
                                        {{ $attempt['lesson_title'] }}
                                    </a>
                                    <span>· {{ $attempt['completed_at']->format('d M, H:i') }} WIB</span>
                                </p>
                            </div>

                            <div class="text-end">
                                <p class="fi-cc-fg font-mono text-sm leading-none font-medium tabular-nums">
                                    {{ number_format($attempt['accuracy'], 1) }}%
                                </p>
                                <p class="fi-cc-muted mt-1 font-mono text-xs tabular-nums">
                                    @if ($attempt['passed'])
                                        Lulus · +{{ number_format($attempt['xp_earned']) }} XP
                                    @else
                                        Belum lulus
                                    @endif
                                </p>
                            </div>
                        </div>
                    </li>
                @endforeach
            </ul>
        @endif
    </x-filament::section>
</x-filament-widgets::widget>
