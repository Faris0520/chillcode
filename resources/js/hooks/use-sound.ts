import { soundManager, type PlaySoundOptions, type SoundEvent } from '@/lib/sound-manager';
import { useCallback, useSyncExternalStore } from 'react';

function subscribe(listener: () => void): () => void {
    return soundManager.subscribe(listener);
}

function getSnapshot(): boolean {
    return soundManager.isEnabled();
}

function getServerSnapshot(): boolean {
    return true;
}

export function useSound() {
    const enabled = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

    const toggle = useCallback(() => soundManager.toggle(), []);
    const setEnabled = useCallback((next: boolean) => soundManager.setEnabled(next), []);
    const play = useCallback((event: SoundEvent, options?: PlaySoundOptions) => {
        soundManager.play(event, options);
    }, []);

    return {
        enabled,
        toggle,
        setEnabled,
        play,
    };
}
