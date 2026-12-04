// Browser-side audio helpers for the Sarvam voice assistant.
// MediaRecorder gives us webm/opus (Chrome) or mp4 (Safari); Sarvam's STT
// wants wav/mp3, so we decode + downsample to 16 kHz mono 16-bit PCM WAV
// entirely in the browser before uploading.

export async function blobToWav(blob: Blob): Promise<Blob> {
    const arrayBuf = await blob.arrayBuffer();
    const AudioCtx: typeof AudioContext =
        (window as any).AudioContext || (window as any).webkitAudioContext;
    const decodeCtx = new AudioCtx();
    const decoded = await decodeCtx.decodeAudioData(arrayBuf.slice(0));
    decodeCtx.close?.();

    const targetRate = 16000;
    const frames = Math.ceil(decoded.duration * targetRate);
    const offline = new OfflineAudioContext(1, frames, targetRate);
    const src = offline.createBufferSource();
    src.buffer = decoded;
    src.connect(offline.destination);
    src.start(0);
    const rendered = await offline.startRendering();

    return encodeWav(rendered.getChannelData(0), targetRate);
}

function encodeWav(samples: Float32Array, sampleRate: number): Blob {
    const buffer = new ArrayBuffer(44 + samples.length * 2);
    const view = new DataView(buffer);

    const writeString = (offset: number, str: string) => {
        for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
    };

    writeString(0, 'RIFF');
    view.setUint32(4, 36 + samples.length * 2, true);
    writeString(8, 'WAVE');
    writeString(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, 1, true); // mono
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(36, 'data');
    view.setUint32(40, samples.length * 2, true);

    let offset = 44;
    for (let i = 0; i < samples.length; i++, offset += 2) {
        const s = Math.max(-1, Math.min(1, samples[i]));
        view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    }
    return new Blob([view], { type: 'audio/wav' });
}

let stopCurrentClip: (() => void) | null = null;

/**
 * Immediately cut off whatever TTS clip is currently playing (used by the
 * assistant's "stop" control). Safe to call when nothing is playing.
 */
export function stopSpeaking(): void {
    stopCurrentClip?.();
}

/**
 * Play a base64-encoded WAV coming back from /api/voice/tts.
 * Resolves `true` if playback actually started, `false` if the browser
 * blocked it (autoplay policy — no user gesture yet).
 */
export function playBase64Wav(b64: string): Promise<boolean> {
    return new Promise((resolve) => {
        try {
            const audio = new Audio(`data:audio/wav;base64,${b64}`);
            let settled = false;
            const stopFn = () => {
                try { audio.pause(); } catch { /* noop */ }
                done(true);
            };
            const done = (ok: boolean) => {
                if (settled) return;
                settled = true;
                if (stopCurrentClip === stopFn) stopCurrentClip = null;
                resolve(ok);
            };
            stopCurrentClip = stopFn;
            audio.onended = () => done(true);
            audio.onerror = () => done(false);
            const p = audio.play();
            if (p && typeof p.then === 'function') {
                p.then(() => {
                    // started OK; wait for onended
                }).catch(() => done(false));
            }
        } catch {
            resolve(false);
        }
    });
}

export interface Recorder {
    stop: () => void;
    promise: Promise<Blob>;
}

/**
 * Record from the mic with automatic silence detection.
 * Stops ~1.6s after the speaker goes quiet (once speech was detected),
 * or at a hard 15s cap, or when .stop() is called.
 */
export async function startRecording(): Promise<Recorder> {
    const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
    });

    const mime = MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : MediaRecorder.isTypeSupported('audio/mp4')
        ? 'audio/mp4'
        : '';
    const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    const chunks: BlobPart[] = [];
    rec.ondataavailable = (e) => e.data.size > 0 && chunks.push(e.data);

    const AudioCtx: typeof AudioContext =
        (window as any).AudioContext || (window as any).webkitAudioContext;
    const actx = new AudioCtx();
    const source = actx.createMediaStreamSource(stream);
    const analyser = actx.createAnalyser();
    analyser.fftSize = 2048;
    source.connect(analyser);
    const data = new Uint8Array(analyser.fftSize);

    let stopped = false;
    let speechSeen = false;
    let silenceStart = 0;
    let raf = 0;
    const startedAt = Date.now();

    const cleanup = () => {
        cancelAnimationFrame(raf);
        stream.getTracks().forEach((t) => t.stop());
        actx.close?.();
    };

    const finish = () => {
        if (stopped) return;
        stopped = true;
        try {
            rec.stop();
        } catch {
            /* already inactive */
        }
        cleanup();
    };

    const monitor = () => {
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) {
            const v = (data[i] - 128) / 128;
            sum += v * v;
        }
        const rms = Math.sqrt(sum / data.length);

        const now = Date.now();
        if (rms > 0.02) {
            speechSeen = true;
            silenceStart = 0;
        } else if (speechSeen) {
            if (!silenceStart) silenceStart = now;
            else if (now - silenceStart > 1600) return finish();
        }
        if (now - startedAt > 15000) return finish();
        raf = requestAnimationFrame(monitor);
    };

    const promise = new Promise<Blob>((resolve) => {
        rec.onstop = () => resolve(new Blob(chunks, { type: mime || 'audio/webm' }));
    });

    rec.start();
    raf = requestAnimationFrame(monitor);

    return { stop: finish, promise };
}
