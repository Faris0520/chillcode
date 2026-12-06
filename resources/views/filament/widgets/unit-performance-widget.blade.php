<x-filament-widgets::widget>
    <x-filament::section
        heading="Performa per Unit"
        description="Tingkat kelulusan percobaan selesai dan sebaran materi di setiap unit kurikulum."
    >
        @if ($units->isEmpty())
            <x-filament::empty-state
                :contained="false"
                icon="heroicon-o-rectangle-stack"
                icon-color="gray"
                heading="Belum ada unit kurikulum"
                description="Buat unit belajar pertama agar performa per unit dapat dipantau."
            >
                <x-slot name="footer">
                    <x-filament::button tag="a" :href="$createUnitUrl">
                        Buat unit
                    </x-filament::button>
                </x-slot>
            </x-filament::empty-state>
        @else
            <ul class="space-y-4" role="list">
                @foreach ($units as $unit)
                    @php
                        $width = $unit['attempts_count'] > 0
                            ? max(4, min(100, (int) round($unit['pass_rate'])))
                            : 0;
                    @endphp
                    <li class="space-y-1.5">
                        <div class="flex items-baseline justify-between gap-3">
                            <div class="min-w-0">
                                <a
                                    href="{{ $unit['edit_url'] }}"
                                    class="fi-cc-fg truncate text-sm font-medium underline-offset-2 hover:underline"
                                >
                                    Unit {{ $unit['position'] }}: {{ $unit['unit_title'] }}
                                </a>
                                <p class="fi-cc-muted text-xs">
                                    <a
                                        href="{{ $unit['lessons_url'] }}"
                                        class="underline-offset-2 hover:underline focus-visible:underline"
                                    >
                                        {{ number_format($unit['lessons_count']) }} materi
                                        <span class="sr-only">di {{ $unit['unit_title'] }}</span>
                                    </a>
                                    <span>· {{ number_format($unit['attempts_count']) }} percobaan</span>
                                </p>
                            </div>
                            <div class="shrink-0 text-end font-mono text-xs font-medium tabular-nums fi-cc-fg">
                                @if ($unit['attempts_count'] > 0)
                                    {{ number_format($unit['pass_rate'], 1) }}% lulus
                                @else
                                    <span class="fi-cc-muted">Belum ada data</span>
                                @endif
                            </div>
                        </div>

                        <div
                            class="fi-cc-bar-track h-2.5 w-full overflow-hidden rounded-full"
                            role="progressbar"
                            aria-label="Tingkat kelulusan {{ $unit['unit_title'] }}"
                            aria-valuenow="{{ (int) round($unit['pass_rate']) }}"
                            aria-valuemin="0"
                            aria-valuemax="100"
                        >
                            @if ($width > 0)
                                <div
                                    class="fi-cc-bar-fill h-2.5 rounded-full"
                                    style="width: {{ $width }}%"
                                ></div>
                            @endif
                        </div>
                    </li>
                @endforeach
            </ul>
        @endif
    </x-filament::section>
</x-filament-widgets::widget>
