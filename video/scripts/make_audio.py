#!/usr/bin/env python3
"""Build every audio asset for the promo, plus the lip-sync data.

    python3 scripts/make_audio.py                 # everything (voices + music + sfx + lipsync)
    python3 scripts/make_audio.py --analyze-only  # keep the voice WAVs that are there (e.g. your
                                                  # own recordings), only rebuild lipsync.json
    python3 scripts/make_audio.py --no-voices     # music + sfx only
    AZURE_SPEECH_REGION=westeurope AZURE_SPEECH_KEY=... python3 scripts/make_audio.py --azure
                                                  # natural Kazakh neural voices (Azure, kk-KZ)

Voices: with --azure, Microsoft Azure neural Kazakh voices (kk-KZ-AigulNeural, kk-KZ-DauletNeural),
settings per line in dialogue.json ("azure"). Without it, the offline `espeak-ng` Kazakh voice ("kk"),
a robotic *guide* voice for timing and lip-sync, not a final voice-over. Replace the files in public/audio/voice/ with real recordings
(same file names) and re-run with --analyze-only. See README.md, section "Audio".

Music and sound effects are synthesised here from scratch (sine/noise synthesis), so they are
original and free of third-party rights.
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile
import urllib.request
import wave
from xml.sax.saxutils import escape

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIALOGUE = os.path.join(ROOT, 'src', 'data', 'dialogue.json')
LIPSYNC = os.path.join(ROOT, 'src', 'data', 'lipsync.json')
VOICE_DIR = os.path.join(ROOT, 'public', 'audio', 'voice')
SFX_DIR = os.path.join(ROOT, 'public', 'audio', 'sfx')
MUSIC_DIR = os.path.join(ROOT, 'public', 'audio', 'music')
SR = 48000
FPS = 30
rng = np.random.default_rng(7)


# ---------------------------------------------------------------- wav io
def write_wav(path, x, sr=SR):
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    peak = np.max(np.abs(x)) or 1.0
    if peak > 0.98:
        x = x / peak * 0.98
    data = (x * 32767).astype('<i2')
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(data.tobytes())


def read_wav_mono(path):
    """Decode any audio file to mono float at SR via ffmpeg."""
    out = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'],
                         check=True, capture_output=True).stdout
    return np.frombuffer(out, dtype='<i2').astype(np.float64) / 32768.0


def duration(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path],
                         check=True, capture_output=True, text=True).stdout
    return float(out.strip())


# ---------------------------------------------------------------- voices
def tts_line(line, tmp):
    """espeak-ng Kazakh, sped up just enough to fit the line's slot."""
    t = line['tts']
    budget = line['maxFrames'] / FPS - 0.25
    raw = os.path.join(tmp, line['id'] + '_raw.wav')
    for speed in range(150, 300, 5):
        subprocess.run(['espeak-ng', '-v', t['voice'], '-p', str(t['pitch']), '-a', '180', '-s', str(speed),
                        '-g', '1', '-w', raw, line['text']], check=True)
        # trim leading/trailing silence before measuring
        x = read_wav_mono(raw)
        idx = np.where(np.abs(x) > 0.02)[0]
        d = (idx[-1] - idx[0]) / SR if len(idx) else 0
        if d <= budget:
            break
    out = os.path.join(VOICE_DIR, line['id'] + '.wav')
    # Gentle voice chain: trim, de-harsh, light compression, small room, loudness to -16 LUFS.
    af = ('silenceremove=start_periods=1:start_threshold=-45dB,areverse,'
          'silenceremove=start_periods=1:start_threshold=-45dB,areverse,'
          'highpass=f=90,lowpass=f=7000,equalizer=f=250:t=q:w=1:g=2,'
          'acompressor=threshold=-20dB:ratio=3:attack=5:release=80,'
          'aecho=0.85:0.6:35|60:0.10|0.06,loudnorm=I=-16:TP=-1.5:LRA=7,apad=pad_dur=0.05')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', raw, '-af', af, '-ar', str(SR), '-ac', '2', out], check=True)
    print(f"  voice {line['id']}: espeak speed {speed}, {duration(out):.2f}s (slot {line['maxFrames'] / FPS:.2f}s)")


def azure_line(line, tmp):
    """Azure neural TTS (REST). The key comes from AZURE_SPEECH_KEY, or is injected by a proxy."""
    region = os.environ.get('AZURE_SPEECH_REGION')
    if not region:
        sys.exit('Set AZURE_SPEECH_REGION (e.g. westeurope) for --azure')
    key = os.environ.get('AZURE_SPEECH_KEY', 'injected-by-proxy')
    a = line['azure']
    budget = line['maxFrames'] / FPS - 0.25
    raw = os.path.join(tmp, line['id'] + '_az.wav')
    rate = a.get('rate', 0)
    for attempt in range(6):
        ssml = (f"<speak version='1.0' xml:lang='kk-KZ'><voice name='{a['voice']}'>"
                f"<prosody rate='{rate:+d}%' pitch='{a.get('pitch', 0):+d}%'>{escape(line['text'])}</prosody>"
                f"</voice></speak>")
        req = urllib.request.Request(
            f'https://{region}.tts.speech.microsoft.com/cognitiveservices/v1', data=ssml.encode('utf-8'),
            headers={'Ocp-Apim-Subscription-Key': key, 'Content-Type': 'application/ssml+xml',
                     'X-Microsoft-OutputFormat': 'riff-48khz-16bit-mono-pcm', 'User-Agent': 'promo-audio-builder'})
        with urllib.request.urlopen(req, timeout=60) as r, open(raw, 'wb') as f:
            f.write(r.read())
        x = read_wav_mono(raw)
        idx = np.where(np.abs(x) > 0.01)[0]
        d = (idx[-1] - idx[0]) / SR if len(idx) else 0
        if d <= budget:
            break
        rate = int(np.ceil(((100 + rate) * d / budget * 1.03) - 100))  # speed up just enough
    out = os.path.join(VOICE_DIR, line['id'] + '.wav')
    af = ('silenceremove=start_periods=1:start_threshold=-50dB,areverse,'
          'silenceremove=start_periods=1:start_threshold=-50dB,areverse,'
          'highpass=f=70,acompressor=threshold=-22dB:ratio=2.5:attack=8:release=120,'
          'loudnorm=I=-16:TP=-1.5:LRA=7,apad=pad_dur=0.05')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', raw, '-af', af, '-ar', str(SR), '-ac', '2', out], check=True)
    print(f"  voice {line['id']}: {a['voice']} rate {rate:+d}% pitch {a.get('pitch', 0):+d}%, "
          f"{duration(out):.2f}s (slot {line['maxFrames'] / FPS:.2f}s)")


def analyze(line):
    """Per-frame mouth openness 0..1 from the voice WAV's loudness, plus estimated word timings."""
    path = os.path.join(VOICE_DIR, line['id'] + '.wav')
    x = read_wav_mono(path)
    hop = SR // FPS
    n = int(np.ceil(len(x) / hop))
    rms = np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2) + 1e-12) for i in range(n)])
    db = 20 * np.log10(rms + 1e-9)
    ref = np.percentile(db[db > -60], 90) if np.any(db > -60) else -20
    env = np.clip((db - (ref - 30)) / 30, 0, 1)          # 30 dB window under the loud parts
    env = np.convolve(env, [0.25, 0.5, 0.25], mode='same')  # soften frame-to-frame jitter
    voiced = np.where(env > 0.18)[0]
    first, last = (int(voiced[0]), int(voiced[-1])) if len(voiced) else (0, n - 1)
    # Words: spread across the voiced span proportionally to their letter count (+1 for the gap).
    words = line['text'].split()
    weights = np.array([len(w.strip('«»,.?!:;—-')) + 1.5 for w in words], dtype=float)
    edges = first + np.concatenate([[0], np.cumsum(weights)]) / weights.sum() * (last - first + 1)
    timed = [{'word': w, 'start': int(round(edges[i])), 'end': int(round(edges[i + 1]))} for i, w in enumerate(words)]
    return {'durationFrames': n, 'env': [round(float(v), 3) for v in env], 'words': timed}


# ---------------------------------------------------------------- synthesis helpers
def t_axis(sec):
    return np.arange(int(sec * SR)) / SR


def adsr(n, a=0.005, d=0.1, s=0.6, r=0.2, sr=SR):
    a_n, d_n, r_n = int(a * sr), int(d * sr), int(r * sr)
    s_n = max(n - a_n - d_n - r_n, 0)
    env = np.concatenate([np.linspace(0, 1, a_n, endpoint=False), np.linspace(1, s, d_n, endpoint=False),
                          np.full(s_n, s), np.linspace(s, 0, r_n)])
    return np.pad(env, (0, max(0, n - len(env))))[:n]


def note_hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def lowpass(x, cutoff):
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc = (1 - a) * v + a * acc
        y[i] = acc
    return y


def reverb(x, mix=0.18):
    """Small Schroeder-style reverb (comb + allpass), numpy only."""
    out = np.zeros(len(x) + SR)
    xp = np.pad(x, (0, SR))
    wet = np.zeros_like(xp)
    for delay_ms, g in [(29.7, 0.78), (37.1, 0.76), (41.1, 0.74), (43.7, 0.72)]:
        d = int(delay_ms * SR / 1000)
        y = xp.copy()
        for start in range(d, len(y), d):
            end = min(start + d, len(y))
            y[start:end] += g * y[start - d:end - d]
        wet += y
    wet /= 4
    for delay_ms, g in [(5.0, 0.7), (1.7, 0.7)]:
        d = int(delay_ms * SR / 1000)
        y = np.zeros_like(wet)
        buf = wet
        y[:d] = -g * buf[:d]
        for start in range(d, len(y), d):
            end = min(start + d, len(y))
            y[start:end] = -g * buf[start:end] + buf[start - d:end - d] + g * y[start - d:end - d]
        wet = y
    out = xp * (1 - mix) + wet * mix
    return out


# ---------------------------------------------------------------- sound effects
def sfx_pop():
    t = t_axis(0.16)
    f = 900 * np.exp(-t * 18) + 380
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * np.exp(-t * 32)
    x += 0.15 * rng.standard_normal(len(t)) * np.exp(-t * 120)
    return x * 0.6


def sfx_bounce():
    # cartoon "boing": low thump + springy pitch wobble
    t = t_axis(0.45)
    f = 180 + 260 * np.exp(-t * 9) * (1 + 0.25 * np.sin(2 * np.pi * 14 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * np.exp(-t * 7)
    thump = np.sin(2 * np.pi * np.cumsum(70 + 90 * np.exp(-t * 40)) / SR) * np.exp(-t * 25)
    return 0.45 * x + 0.5 * thump


def sfx_page():
    # soft paper flip: band-passed noise with a fast up-down swell and crinkle
    t = t_axis(0.42)
    n = rng.standard_normal(len(t))
    env = np.sin(np.pi * np.clip(t / 0.36, 0, 1)) ** 1.6
    hi = n - lowpass(n, 1800)
    body = lowpass(hi, 6000)
    crinkle = (rng.random(len(t)) > 0.995) * rng.standard_normal(len(t)) * 0.6
    return (body * env + lowpass(crinkle, 4000) * env) * 0.5


def sfx_whoosh():
    t = t_axis(0.55)
    n = rng.standard_normal(len(t))
    env = np.sin(np.pi * np.clip(t / 0.5, 0, 1)) ** 2
    # sweep a simple low-pass upward
    out = np.zeros_like(n)
    acc = 0.0
    for i, v in enumerate(n):
        fc = 300 + 3500 * (t[i] / 0.55)
        a = np.exp(-2 * np.pi * fc / SR)
        acc = (1 - a) * v + a * acc
        out[i] = acc
    return out * env * 1.2


def sfx_magic():
    # rising sparkle arpeggio + airy noise
    dur = 1.4
    t = t_axis(dur)
    x = np.zeros_like(t)
    notes = [72, 76, 79, 84, 88, 91, 96, 100]
    for k, m in enumerate(notes):
        st = int(k * 0.08 * SR)
        tt = t[: len(t) - st]
        tone = (np.sin(2 * np.pi * note_hz(m) * tt) + 0.3 * np.sin(2 * np.pi * note_hz(m) * 2.01 * tt))
        x[st:] += tone * np.exp(-tt * 4.5) * 0.22
    air = rng.standard_normal(len(t))
    air = air - lowpass(air, 5000)
    x += air * np.sin(np.pi * t / dur) ** 2 * 0.08
    return reverb(x, 0.35)[: len(t) + SR // 2]


def sfx_shimmer():
    dur = 1.8
    t = t_axis(dur)
    x = np.zeros_like(t)
    for m in [77, 81, 84, 89]:
        x += np.sin(2 * np.pi * note_hz(m) * t + 2 * np.sin(2 * np.pi * 5 * t)) * 0.12
    x *= adsr(len(t), 0.05, 0.3, 0.5, 1.2)
    return reverb(x, 0.4)[: len(t) + SR // 2]


# ---------------------------------------------------------------- music
def build_music(total=30.0):
    """Original light pop/edu groove, 120 BPM in F major. Sections line up with the scenes."""
    bpm = 120
    beat = 60 / bpm
    n = int(total * SR) + SR
    L = np.zeros(n)
    R = np.zeros(n)

    def add(sig, at, pan=0.0, gain=1.0):
        s = int(at * SR)
        e = min(n, s + len(sig))
        if e <= s:
            return
        L[s:e] += sig[: e - s] * gain * (1 - max(0, pan))
        R[s:e] += sig[: e - s] * gain * (1 + min(0, pan))

    def keys(midi, dur):  # soft electric-piano-ish tone
        t = t_axis(dur + 0.4)
        f = note_hz(midi)
        tone = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 3) \
            + 0.12 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t * 6)
        return tone * adsr(len(t), 0.01, 0.25, 0.55, 0.4) * np.exp(-t * 0.7)

    def pluck(midi, dur=0.4):  # marimba-ish
        t = t_axis(dur)
        f = note_hz(midi)
        return (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 30)) * np.exp(-t * 9)

    def bass(midi, dur):
        t = t_axis(dur)
        f = note_hz(midi)
        tone = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t)
        return tone * adsr(len(t), 0.005, 0.08, 0.7, 0.06)

    def kick():
        t = t_axis(0.3)
        return np.sin(2 * np.pi * np.cumsum(50 + 110 * np.exp(-t * 35)) / SR) * np.exp(-t * 12)

    def clap():
        t = t_axis(0.18)
        nz = rng.standard_normal(len(t))
        nz = nz - lowpass(nz, 1200)
        return nz * np.exp(-t * 28) * 0.5

    def shaker():
        t = t_axis(0.06)
        nz = rng.standard_normal(len(t))
        nz = nz - lowpass(nz, 6000)
        return nz * np.exp(-t * 70) * 0.25

    # F  C  Dm Bb  (I V vi IV) — chord tones, bass root
    prog = [([65, 69, 72], 41), ([64, 67, 72], 36), ([62, 65, 69], 38), ([62, 65, 70], 34)]
    melody = [72, 74, 77, 74, 79, 77, 74, 72]  # pentatonic motif, 8ths
    bars = int(total / (4 * beat))
    for b in range(bars):
        t0 = b * 4 * beat
        chord, root = prog[b % 4]
        sec = t0
        intro = sec < 4.9              # scenes 1: lighter
        typo = 16 <= sec < 23          # scene 4: full energy
        ending = sec >= 27             # scene 6: hold
        if ending:
            continue
        for k, m in enumerate(chord):  # keys on beats 1 and 3 (offbeat stab on "and" of 2)
            add(keys(m, beat * 1.6), t0, pan=-0.2 + 0.2 * k, gain=0.10)
            add(keys(m + 12, beat * 0.5), t0 + 1.5 * beat, pan=0.3, gain=0.05)
            add(keys(m, beat * 1.6), t0 + 2 * beat, pan=-0.2 + 0.2 * k, gain=0.08)
        if not intro:
            for i in range(8):
                add(bass(root if i % 4 != 3 else root + 7, beat * 0.45), t0 + i * beat / 2, gain=0.22)
            for i in range(4):
                add(kick(), t0 + i * beat, gain=0.35 if i % 2 == 0 else 0.22)
            add(clap(), t0 + beat, gain=0.5)
            add(clap(), t0 + 3 * beat, gain=0.5)
        for i in range(8):
            add(shaker(), t0 + i * beat / 2 + (0.01 if i % 2 else 0), pan=0.4, gain=0.8 if not intro else 0.5)
        mel_gain = 0.10 if typo else 0.07
        if b % 2 == 1 or typo:
            for i, m in enumerate(melody):
                add(pluck(m - (0 if b % 4 < 2 else 2)), t0 + i * beat / 2, pan=0.25 * (1 if i % 2 else -1),
                    gain=mel_gain)
    # final "ta-da": big F chord at 27.0 s (cover reveal) ringing out
    for k, m in enumerate([53, 60, 65, 69, 72, 77]):
        add(keys(m, 2.6), 27.0, pan=-0.3 + 0.12 * k, gain=0.11)
    for i, m in enumerate([72, 77, 81, 84]):
        add(pluck(m, 0.8), 27.0 + i * 0.07, gain=0.08)
    add(kick(), 27.0, gain=0.4)
    mix = np.stack([reverb(L, 0.15)[:n], reverb(R, 0.15)[:n]], axis=1)
    mix = mix[: int(total * SR)]
    # fades
    fi = int(0.4 * SR)
    fo = int(1.2 * SR)
    mix[:fi] *= np.linspace(0, 1, fi)[:, None]
    mix[-fo:] *= np.linspace(1, 0, fo)[:, None]
    return mix / np.max(np.abs(mix)) * 0.85


# ---------------------------------------------------------------- main
def main():
    args = set(sys.argv[1:])
    with open(DIALOGUE, encoding='utf-8') as f:
        dialogue = json.load(f)
    os.makedirs(VOICE_DIR, exist_ok=True)

    if '--azure' in args:
        print('Voices (Azure neural, kk-KZ):')
        with tempfile.TemporaryDirectory() as tmp:
            for line in dialogue['lines']:
                azure_line(line, tmp)
    elif '--analyze-only' not in args and '--no-voices' not in args:
        if not shutil.which('espeak-ng'):
            sys.exit('espeak-ng not found: install it (apt-get install espeak-ng) or use --analyze-only '
                     'with your own recordings in public/audio/voice/')
        print('Voices (espeak-ng guide track):')
        with tempfile.TemporaryDirectory() as tmp:
            for line in dialogue['lines']:
                tts_line(line, tmp)

    if '--no-voices' not in args:
        print('Lip-sync analysis:')
        lip = {}
        for line in dialogue['lines']:
            path = os.path.join(VOICE_DIR, line['id'] + '.wav')
            if not os.path.exists(path):
                print(f"  {line['id']}: no audio file -> syllable fallback will be used")
                continue
            lip[line['id']] = analyze(line)
            d = lip[line['id']]['durationFrames']
            warn = '  (LONGER THAN SLOT!)' if d > line['maxFrames'] else ''
            print(f"  {line['id']}: {d} frames{warn}")
        with open(LIPSYNC, 'w', encoding='utf-8') as f:
            json.dump(lip, f, ensure_ascii=False)

    if '--analyze-only' in args:
        return
    print('SFX + music:')
    for name, fn in [('pop', sfx_pop), ('bounce', sfx_bounce), ('page', sfx_page), ('whoosh', sfx_whoosh),
                     ('magic', sfx_magic), ('shimmer', sfx_shimmer)]:
        write_wav(os.path.join(SFX_DIR, name + '.wav'), fn())
        print('  sfx', name)
    write_wav(os.path.join(MUSIC_DIR, 'music.wav'), build_music())
    print('  music.wav')


if __name__ == '__main__':
    main()
