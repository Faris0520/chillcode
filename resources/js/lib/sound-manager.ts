export type SoundEvent =
    | 'correct'
    | 'wrong'
    | 'lesson_complete'
    | 'combo'
    | 'badge_unlock'
    | 'select'
    | 'mascot'
    | 'utility_pop';

export interface PlaySoundOptions {
    comboStep?: number;
}

interface SoundConfig {
    file?: string;
    gain: number;
    cooldownMs: number;
}

const STORAGE_KEY = 'chillcode_sound_enabled';
const MASTER_VOLUME = 0.42;
const MAX_COMBO_SEMITONES = 5;

const SOUND_CONFIG: Record<SoundEvent, SoundConfig> = {
    correct: { file: '/sounds/correct.wav', gain: 0.56, cooldownMs: 60 },
    wrong: { file: '/sounds/wrong.wav', gain: 0.48, cooldownMs: 60 },
    lesson_complete: { file: '/sounds/lesson_complete.wav', gain: 0.58, cooldownMs: 250 },
    combo: { file: '/sounds/correct.wav', gain: 0.58, cooldownMs: 60 },
    badge_unlock: { file: '/sounds/badge_unlock.wav', gain: 0.58, cooldownMs: 200 },
    select: { file: '/sounds/select.wav', gain: 0.24, cooldownMs: 50 },
    mascot: { file: '/sounds/mascot.wav', gain: 0.5, cooldownMs: 80 },
    utility_pop: { file: '/sounds/utility_pop.wav', gain: 0.22, cooldownMs: 50 },
};

const VALID_EVENTS = new Set<string>(Object.keys(SOUND_CONFIG));

type WebAudioWindow = Window & {
    webkitAudioContext?: typeof AudioContext;
    ChillCodeSound?: SoundManager;
};

function readStoredPreference(): boolean {
    if (typeof window === 'undefined') {
        return true;
    }

    try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (stored === 'false') {
            return false;
        }
        if (stored === 'true') {
            return true;
        }
    } catch {
        // Storage may be unavailable in private browsing or restricted iframes.
    }

    return true;
}

function writeStoredPreference(enabled: boolean): void {
    if (typeof window === 'undefined') {
        return;
    }

    try {
        window.localStorage.setItem(STORAGE_KEY, String(enabled));
    } catch {
        // Ignore storage write failures so audio toggle still works in memory.
    }
}

function getAudioContextConstructor(): typeof AudioContext | null {
    if (typeof window === 'undefined') {
        return null;
    }

    const audioWindow = window as WebAudioWindow;
    return window.AudioContext ?? audioWindow.webkitAudioContext ?? null;
}

function isSoundEvent(value: string | undefined): value is SoundEvent {
    return typeof value === 'string' && VALID_EVENTS.has(value);
}

class SoundManager {
    private enabled: boolean;
    private context: AudioContext | null = null;
    private masterGain: GainNode | null = null;
    private buffers = new Map<string, AudioBuffer>();
    private loadingFiles = new Set<string>();
    private lastPlayedAt = new Map<SoundEvent, number>();
    private listeners = new Set<() => void>();
    private initialized = false;

    constructor() {
        this.enabled = readStoredPreference();
    }

    public init(): void {
        if (this.initialized || typeof window === 'undefined') {
            return;
        }

        this.initialized = true;
        (window as WebAudioWindow).ChillCodeSound = this;

        const unlock = () => {
            this.unlockAudio();
            window.removeEventListener('pointerdown', unlock, true);
            window.removeEventListener('click', unlock, true);
            window.removeEventListener('keydown', unlock, true);
        };

        window.addEventListener('pointerdown', unlock, { capture: true, passive: true });
        window.addEventListener('click', unlock, { capture: true, passive: true });
        window.addEventListener('keydown', unlock, { capture: true, passive: true });

        window.addEventListener(
            'click',
            (event) => {
                const target = event.target;
                if (!(target instanceof Element)) {
                    return;
                }

                const trigger = target.closest<HTMLElement>('[data-sound]');
                if (!trigger || trigger.matches(':disabled') || trigger.getAttribute('aria-disabled') === 'true') {
                    return;
                }

                const eventName = trigger.dataset.sound;
                if (isSoundEvent(eventName)) {
                    this.play(eventName);
                }
            },
            { passive: true },
        );
    }

    public isEnabled(): boolean {
        return this.enabled;
    }

    public setEnabled(next: boolean, options?: { playConfirmation?: boolean }): void {
        if (this.enabled === next) {
            return;
        }

        this.enabled = next;
        writeStoredPreference(next);
        this.notify();

        if (next && options?.playConfirmation !== false) {
            this.play('select');
        }
    }

    public toggle(): boolean {
        const next = !this.enabled;
        this.setEnabled(next, { playConfirmation: next });
        return next;
    }

    public subscribe(listener: () => void): () => void {
        this.listeners.add(listener);
        return () => {
            this.listeners.delete(listener);
        };
    }

    public play(event: SoundEvent, options: PlaySoundOptions = {}): void {
        if (!this.enabled || typeof window === 'undefined') {
            return;
        }

        const config = SOUND_CONFIG[event];
        const nowMs = Date.now();
        const prevMs = this.lastPlayedAt.get(event) ?? 0;

        if (nowMs - prevMs < config.cooldownMs) {
            return;
        }

        this.lastPlayedAt.set(event, nowMs);

        try {
            const ctx = this.ensureContext();
            if (!ctx || !this.masterGain) {
                return;
            }

            const run = () => {
                this.dispatchSound(ctx, this.masterGain!, event, options);
            };

            if (ctx.state === 'suspended') {
                void ctx
                    .resume()
                    .then(run)
                    .catch(() => {});
                return;
            }

            run();
        } catch {
            // Never allow audio failures to disrupt quiz or learning flows.
        }
    }

    private notify(): void {
        for (const listener of this.listeners) {
            listener();
        }
    }

    private ensureContext(): AudioContext | null {
        if (this.context) {
            return this.context;
        }

        const AudioCtx = getAudioContextConstructor();
        if (!AudioCtx) {
            return null;
        }

        try {
            const ctx = new AudioCtx();
            const master = ctx.createGain();
            master.gain.value = MASTER_VOLUME;
            master.connect(ctx.destination);

            this.context = ctx;
            this.masterGain = master;
            this.preloadBuffers(ctx);

            return ctx;
        } catch {
            return null;
        }
    }

    private unlockAudio(): void {
        const ctx = this.ensureContext();
        if (!ctx) {
            return;
        }

        if (ctx.state === 'suspended') {
            void ctx.resume().catch(() => {});
        }
    }

    private preloadBuffers(ctx: AudioContext): void {
        const uniqueFiles = new Set<string>();
        for (const cfg of Object.values(SOUND_CONFIG)) {
            if (cfg.file) {
                uniqueFiles.add(cfg.file);
            }
        }

        for (const url of uniqueFiles) {
            if (this.buffers.has(url) || this.loadingFiles.has(url)) {
                continue;
            }

            this.loadingFiles.add(url);
            void fetch(url)
                .then((res) => {
                    if (!res.ok) {
                        throw new Error(`HTTP ${res.status}`);
                    }
                    return res.arrayBuffer();
                })
                .then((data) => ctx.decodeAudioData(data.slice(0)))
                .then((decoded) => {
                    this.buffers.set(url, decoded);
                })
                .catch(() => {
                    // Synthesizer fallback covers any asset that fails to load or decode.
                })
                .finally(() => {
                    this.loadingFiles.delete(url);
                });
        }
    }

    private dispatchSound(ctx: AudioContext, destination: AudioNode, event: SoundEvent, options: PlaySoundOptions): void {
        const config = SOUND_CONFIG[event];
        const buffer = config.file ? this.buffers.get(config.file) : undefined;

        if (event === 'lesson_complete') {
            this.playLessonCompleteFanfare(ctx, destination, config.gain, buffer);
            return;
        }

        if (event === 'combo') {
            const step = Math.max(2, options.comboStep ?? 2);
            const semitones = Math.min(step - 1, MAX_COMBO_SEMITONES);
            const rate = Math.pow(2, semitones / 12);

            if (buffer) {
                this.playBuffer(ctx, destination, buffer, config.gain, rate);
                this.playTone(ctx, destination, {
                    frequency: 1046.5 * rate,
                    startOffset: 0.08,
                    duration: 0.14,
                    gain: config.gain * 0.28,
                    type: 'sine',
                });
                return;
            }

            this.synthesizeEvent(ctx, destination, event, config.gain, options);
            return;
        }

        if (buffer) {
            this.playBuffer(ctx, destination, buffer, config.gain, 1);
            return;
        }

        this.synthesizeEvent(ctx, destination, event, config.gain, options);
    }

    private playBuffer(ctx: AudioContext, destination: AudioNode, buffer: AudioBuffer, gainLevel: number, playbackRate: number): void {
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.playbackRate.value = playbackRate;

        const gain = ctx.createGain();
        gain.gain.value = gainLevel;

        source.connect(gain);
        gain.connect(destination);
        source.start(ctx.currentTime);
    }

    private playLessonCompleteFanfare(
        ctx: AudioContext,
        destination: AudioNode,
        gainLevel: number,
        tailBuffer?: AudioBuffer,
    ): void {
        const notes = [
            { freq: 523.25, offset: 0, duration: 0.14 },
            { freq: 659.25, offset: 0.1, duration: 0.14 },
            { freq: 783.99, offset: 0.2, duration: 0.16 },
            { freq: 1046.5, offset: 0.31, duration: 0.36 },
        ];

        for (const note of notes) {
            this.playTone(ctx, destination, {
                frequency: note.freq,
                startOffset: note.offset,
                duration: note.duration,
                gain: gainLevel * 0.52,
                type: 'triangle',
            });
            this.playTone(ctx, destination, {
                frequency: note.freq * 2,
                startOffset: note.offset,
                duration: note.duration * 0.85,
                gain: gainLevel * 0.16,
                type: 'sine',
            });
        }

        if (tailBuffer) {
            const source = ctx.createBufferSource();
            source.buffer = tailBuffer;
            const gain = ctx.createGain();
            gain.gain.value = gainLevel * 0.45;
            source.connect(gain);
            gain.connect(destination);
            source.start(ctx.currentTime + 0.28);
        }
    }

    private synthesizeEvent(
        ctx: AudioContext,
        destination: AudioNode,
        event: SoundEvent,
        gainLevel: number,
        options: PlaySoundOptions,
    ): void {
        switch (event) {
            case 'correct': {
                this.playTone(ctx, destination, { frequency: 523.25, startOffset: 0, duration: 0.11, gain: gainLevel * 0.65, type: 'triangle' });
                this.playTone(ctx, destination, { frequency: 783.99, startOffset: 0.085, duration: 0.2, gain: gainLevel * 0.72, type: 'triangle' });
                break;
            }
            case 'combo': {
                const step = Math.max(2, options.comboStep ?? 2);
                const semitones = Math.min(step - 1, MAX_COMBO_SEMITONES);
                const ratio = Math.pow(2, semitones / 12);

                this.playTone(ctx, destination, {
                    frequency: 523.25 * ratio,
                    startOffset: 0,
                    duration: 0.1,
                    gain: gainLevel * 0.6,
                    type: 'triangle',
                });
                this.playTone(ctx, destination, {
                    frequency: 783.99 * ratio,
                    startOffset: 0.075,
                    duration: 0.16,
                    gain: gainLevel * 0.68,
                    type: 'triangle',
                });
                this.playTone(ctx, destination, {
                    frequency: 1046.5 * ratio,
                    startOffset: 0.14,
                    duration: 0.18,
                    gain: gainLevel * 0.42,
                    type: 'sine',
                });
                break;
            }
            case 'wrong': {
                // Soft low-pass filtered nudge so errors stay encouraging rather than jarring.
                const filter = ctx.createBiquadFilter();
                filter.type = 'lowpass';
                filter.frequency.value = 820;
                filter.connect(destination);

                this.playTone(ctx, filter, { frequency: 329.63, startOffset: 0, duration: 0.12, gain: gainLevel * 0.62, type: 'triangle' });
                this.playTone(ctx, filter, { frequency: 261.63, startOffset: 0.1, duration: 0.16, gain: gainLevel * 0.58, type: 'sine' });
                break;
            }
            case 'badge_unlock': {
                this.playTone(ctx, destination, { frequency: 783.99, startOffset: 0, duration: 0.13, gain: gainLevel * 0.52, type: 'sine' });
                this.playTone(ctx, destination, { frequency: 1046.5, startOffset: 0.09, duration: 0.16, gain: gainLevel * 0.58, type: 'sine' });
                this.playTone(ctx, destination, { frequency: 1567.98, startOffset: 0.18, duration: 0.28, gain: gainLevel * 0.46, type: 'triangle' });
                break;
            }
            case 'select': {
                this.playTone(ctx, destination, {
                    frequency: 660,
                    endFrequency: 780,
                    startOffset: 0,
                    duration: 0.045,
                    gain: gainLevel * 0.75,
                    type: 'sine',
                });
                break;
            }
            case 'mascot': {
                this.playTone(ctx, destination, {
                    frequency: 490,
                    endFrequency: 740,
                    startOffset: 0,
                    duration: 0.11,
                    gain: gainLevel * 0.65,
                    type: 'sine',
                });
                break;
            }
            case 'utility_pop': {
                this.playTone(ctx, destination, {
                    frequency: 980,
                    endFrequency: 1220,
                    startOffset: 0,
                    duration: 0.036,
                    gain: gainLevel * 0.7,
                    type: 'sine',
                });
                break;
            }
            case 'lesson_complete': {
                this.playLessonCompleteFanfare(ctx, destination, gainLevel);
                break;
            }
        }
    }

    private playTone(
        ctx: AudioContext,
        destination: AudioNode,
        params: {
            frequency: number;
            endFrequency?: number;
            startOffset: number;
            duration: number;
            gain: number;
            type: OscillatorType;
        },
    ): void {
        const start = ctx.currentTime + params.startOffset;
        const end = start + params.duration;

        const osc = ctx.createOscillator();
        const env = ctx.createGain();

        osc.type = params.type;
        osc.frequency.setValueAtTime(params.frequency, start);
        if (params.endFrequency !== undefined) {
            osc.frequency.exponentialRampToValueAtTime(params.endFrequency, end);
        }

        // Exponential decay down to a tiny non-zero floor prevents speaker click artifacts.
        env.gain.setValueAtTime(0.0001, start);
        env.gain.linearRampToValueAtTime(Math.max(params.gain, 0.001), start + 0.01);
        env.gain.exponentialRampToValueAtTime(0.0001, end);

        osc.connect(env);
        env.connect(destination);

        osc.start(start);
        osc.stop(end + 0.02);
    }
}

export const soundManager = new SoundManager();

export function initializeSoundSystem(): void {
    soundManager.init();
}
