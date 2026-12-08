export function base64ToWavBlob(base64: string): Blob {
  const byteChars = atob(base64);
  const byteNumbers = new Uint8Array(byteChars.length);
  for (let i = 0; i < byteChars.length; i++) {
    byteNumbers[i] = byteChars.charCodeAt(i);
  }
  return new Blob([byteNumbers], { type: "audio/wav" });
}

export function base64ToBlobUrl(base64: string): string {
  const blob = base64ToWavBlob(base64);
  return URL.createObjectURL(blob);
}

let sharedAudioCtx: AudioContext | null = null;

/**
 * Unlocks iOS Safari WebKit audio playback synchronously during a user tap
 * before an async TTS fetch resolves.
 */
export function unlockIOSAudio(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === "suspended") {
      sharedAudioCtx.resume().catch(() => {});
    }
    const buffer = sharedAudioCtx.createBuffer(1, 1, 22050);
    const source = sharedAudioCtx.createBufferSource();
    source.buffer = buffer;
    source.connect(sharedAudioCtx.destination);
    source.start(0);
  } catch {
    // Safe fallback on restricted environments
  }
}
