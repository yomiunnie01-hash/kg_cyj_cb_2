"""
빙의했습니다! — BGM·효과음 생성 스크립트 (자체 작곡·합성, 저작권 걱정 없음)

  python tools/compose_audio.py

필요 패키지: numpy, lameenc (pip install numpy lameenc)
출력: assets/audio/*.mp3

BGM  'Waltz of the Wandering Soul' — 3/4 왈츠, 78 BPM, D장조, 16마디 무한 루프
     오르골(멜로디) + 하프 아르페지오 + 은은한 현악 패드 + 리버브
SFX  click / select / start / chapter / reveal / hidden
"""
import os
import sys

import numpy as np
import lameenc

SR = 44100
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "audio")
rng = np.random.default_rng(7)


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def env_ad(n, attack, tau):
    t = np.arange(n) / SR
    a = np.minimum(1.0, t / max(attack, 1e-4))
    return a * np.exp(-t / tau)


# ---------------------------------------------------------------- 음색
def music_box(midi, dur=2.6, vel=1.0):
    f = hz(midi)
    n = int(dur * SR)
    t = np.arange(n) / SR
    tau = 1.5 * (440 / f) ** 0.35
    out = np.zeros(n)
    for ratio, amp, td in [(1, 1.0, 1.0), (2, .22, .55), (3, .08, .35), (5.4, .07, .12), (8.9, .03, .06)]:
        if f * ratio > SR / 2.2:
            continue
        out += amp * np.sin(2 * np.pi * f * ratio * t) * env_ad(n, .002, tau * td)
    return out * vel


def harp(midi, dur=3.0, vel=1.0):
    f = hz(midi)
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for k in range(1, 8):
        if f * k > SR / 2.2:
            break
        out += (1 / k ** 1.6) * np.sin(2 * np.pi * f * k * t + k) * env_ad(n, .003, 2.2 / k ** 0.75)
    return out * vel


def pad(midis, dur, vel=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for m in midis:
        f = hz(m)
        for det in (-0.12, 0.0, 0.13):
            ff = f * 2 ** (det / 12)
            out += np.sin(2 * np.pi * ff * t) + .18 * np.sin(2 * np.pi * 2 * ff * t) + .06 * np.sin(2 * np.pi * 3 * ff * t)
    att, rel = min(.7, dur / 3), min(.9, dur / 3)
    e = np.ones(n)
    a, r = int(att * SR), int(rel * SR)
    e[:a] = np.linspace(0, 1, a) ** 2
    e[-r:] *= np.linspace(1, 0, r) ** 2
    return out * e * vel / (len(midis) * 3)


def bell(midi, dur=3.0, vel=1.0):
    f = hz(midi)
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for ratio, amp, tau in [(1, 1, 1.6), (2.0, .55, 1.0), (2.76, .4, .7), (5.4, .22, .35), (8.93, .1, .2)]:
        if f * ratio > SR / 2.2:
            continue
        out += amp * np.sin(2 * np.pi * f * ratio * t) * env_ad(n, .001, tau)
    return out * vel


# ---------------------------------------------------------------- 공간감
def reverb_ir(seconds=2.4, seed=0):
    r = np.random.default_rng(seed)
    n = int(seconds * SR)
    t = np.arange(n) / SR
    ir = r.standard_normal(n) * np.exp(-t / (seconds / 6.5))
    # 고음을 살짝 깎아 따뜻하게
    k = 12
    ir = np.convolve(ir, np.ones(k) / k, mode="same")
    ir[0] = 0
    return ir / np.sqrt(np.sum(ir ** 2))


def convolve(x, ir):
    n = len(x) + len(ir) - 1
    size = 1 << (n - 1).bit_length()
    y = np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(ir, size), size)[:n]
    return y


def stereo_reverb(mono, wet=.32, seconds=2.4):
    irl, irr = reverb_ir(seconds, 1), reverb_ir(seconds, 2)
    l = convolve(mono, irl)
    r = convolve(mono, irr)
    dry = np.zeros(len(l))
    dry[:len(mono)] = mono
    return np.stack([dry * (1 - wet) + l * wet * .55, dry * (1 - wet) + r * wet * .55])


def place(buf, sig, at):
    s = int(at * SR)
    e = min(len(buf), s + len(sig))
    if s < len(buf):
        buf[s:e] += sig[: e - s]


def normalize(st, peak=0.89):
    m = np.max(np.abs(st))
    return st * (peak / m) if m > 0 else st


def write_mp3(path, st, kbps=128):
    st = np.clip(st, -1, 1)
    pcm = (st.T * 32767).astype("<i2").tobytes()
    enc = lameenc.Encoder()
    enc.set_bit_rate(kbps)
    enc.set_in_sample_rate(SR)
    enc.set_channels(2)
    enc.set_quality(2)
    data = enc.encode(pcm) + enc.flush()
    with open(path, "wb") as fh:
        fh.write(data)
    print(f"  {os.path.basename(path):14s} {st.shape[1] / SR:5.1f}s  {len(data) / 1024:6.0f} KB")


# ---------------------------------------------------------------- BGM
D, E, Fs, G, A, B, Cs = 62, 64, 66, 67, 69, 71, 73

CHORDS = {  # (베이스 루트, 화음 구성음)
    "Dmaj7": (50, [62, 66, 69, 73]), "Bm7": (47, [59, 62, 66, 69]), "Gmaj7": (43, [55, 59, 62, 66]),
    "Asus": (45, [57, 62, 64, 69]), "A": (45, [57, 61, 64, 69]), "F#m7": (42, [54, 57, 61, 64]),
    "Em7": (40, [52, 55, 59, 62]), "A7": (45, [57, 61, 64, 67]), "D7": (50, [62, 66, 69, 72]),
    "Gm6": (43, [55, 58, 62, 64]), "B7": (47, [59, 63, 66, 69]), "Dmaj9": (50, [62, 66, 69, 73, 76]),
}
# 마디별 화음: [(시작 박, 길이 박, 화음)]
PROG = [
    [(0, 3, "Dmaj7")], [(0, 3, "Bm7")], [(0, 3, "Gmaj7")], [(0, 1.5, "Asus"), (1.5, 1.5, "A")],
    [(0, 3, "F#m7")], [(0, 3, "Bm7")], [(0, 3, "Em7")], [(0, 3, "A7")],
    [(0, 3, "Dmaj7")], [(0, 3, "D7")], [(0, 3, "Gmaj7")], [(0, 3, "Gm6")],
    [(0, 3, "F#m7")], [(0, 3, "B7")], [(0, 1.5, "Em7"), (1.5, 1.5, "A7")], [(0, 3, "Dmaj9")],
]
# 멜로디: 마디별 [(시작 박, 길이 박, MIDI)]
MEL = [
    [(0, 2, 78), (2, 1, 81)],
    [(0, 1.5, 86), (1.5, .5, 85), (2, 1, 83)],
    [(0, 2, 83), (2, .5, 81), (2.5, .5, 79)],
    [(0, 3, 81)],
    [(0, 2, 85), (2, 1, 81)],
    [(0, 1, 86), (1, 1, 85), (2, 1, 83)],
    [(0, 1.5, 79), (1.5, .5, 81), (2, 1, 83)],
    [(0, 2, 81), (2, .5, 79), (2.5, .5, 76)],
    [(0, 2, 78), (2, 1, 81)],
    [(0, 1.5, 86), (1.5, .5, 88), (2, 1, 90)],
    [(0, 1, 90), (1, 1, 88), (2, 1, 86)],
    [(0, 2, 82), (2, 1, 81)],
    [(0, 1.5, 81), (1.5, .5, 78), (2, 1, 81)],
    [(0, 1.5, 83), (1.5, .5, 81), (2, 1, 78)],
    [(0, 1, 79), (1, 1, 83), (2, 1, 85)],
    [(0, 3, 86)],
]


def make_bgm():
    bpm = 78
    beat = 60 / bpm
    bar = beat * 3
    total = bar * len(PROG)
    tail = 4.0
    n = int((total + tail) * SR)
    mel = np.zeros(n)
    acc = np.zeros(n)
    pads = np.zeros(n)

    for i, (chords, notes) in enumerate(zip(PROG, MEL)):
        t0 = i * bar
        # 멜로디 (오르골) — 약간의 셈여림 변화
        for (b, d, m) in notes:
            vel = .55 + .1 * (b == 0)
            place(mel, music_box(m, 2.8, vel), t0 + b * beat)
            if d >= 2:  # 긴 음에는 한 옥타브 위 잔향음
                place(mel, music_box(m + 12, 1.6, vel * .18), t0 + (b + 1) * beat)
        for (cb, cd, name) in chords:
            root, tones = CHORDS[name]
            # 베이스: 첫 박
            place(acc, harp(root, 3.2, .42), t0 + cb * beat)
            # 하프 아르페지오 (8분음표)
            arp = [root + 12 if root < 48 else root, tones[1] - 12 if tones[1] > 64 else tones[1],
                   tones[0], tones[2], tones[1], tones[3] if len(tones) > 3 else tones[2]]
            steps = int(cd * 2)
            for s in range(1, steps):
                m = arp[s % len(arp)]
                place(acc, harp(m, 2.2, .16 + .03 * (s % 2 == 0)), t0 + (cb + s * .5) * beat)
            # 현악 패드
            place(pads, pad([root + 12] + tones[:3], cd * beat + .9, .35), t0 + cb * beat)

    # 4마디마다 높은 별빛 종소리
    for i in range(0, len(PROG), 4):
        place(mel, bell(93 if i % 8 == 0 else 90, 3, .06), i * bar + 2 * beat)

    mono = mel * 1.0 + acc * .9 + pads * .55
    st = stereo_reverb(mono, wet=.38, seconds=2.8)
    # 하프는 살짝 왼쪽, 오르골은 살짝 오른쪽
    st[0, : len(acc)] += acc * .08
    st[1, : len(mel)] += mel * .08

    # 루프 접합: 끝부분 잔향을 앞부분에 겹쳐 끊김 없이 반복
    L = int(total * SR)
    looped = st[:, :L].copy()
    rest = st[:, L:]
    looped[:, : rest.shape[1]] += rest
    return normalize(looped, .8)


# ---------------------------------------------------------------- SFX
def finish(mono, wet=.25, seconds=1.4, length=None, peak=.85):
    st = stereo_reverb(mono, wet, seconds)
    if length:
        st = st[:, : int(length * SR)]
    fade = int(.05 * SR)
    st[:, -fade:] *= np.linspace(1, 0, fade)
    return normalize(st, peak)


def sfx_click():
    n = int(.35 * SR)
    t = np.arange(n) / SR
    x = (np.sin(2 * np.pi * 2093 * t) * .6 + np.sin(2 * np.pi * 3136 * t) * .3) * env_ad(n, .001, .035)
    x += rng.standard_normal(n) * env_ad(n, .0005, .004) * .15
    return finish(x, .12, .5, .35, .55)


def sfx_select():
    buf = np.zeros(int(1.6 * SR))
    for i, m in enumerate([81, 85, 88, 93]):
        place(buf, music_box(m, 1.4, .7 - i * .08), i * .055)
    return finish(buf, .28, 1.2, 1.6, .7)


def sfx_start():
    buf = np.zeros(int(3.2 * SR))
    notes = [74, 76, 78, 81, 83, 86, 88, 90, 93, 95, 98]
    for i, m in enumerate(notes):
        place(buf, harp(m - 12, 2.2, .35), i * .06)
        place(buf, bell(m, 2.0, .18 * (1 - i / 14)), i * .06 + .02)
    place(buf, pad([62, 66, 69, 73], 2.4, .5), .1)
    return finish(buf, .4, 2.2, 3.2, .8)


def sfx_chapter():
    buf = np.zeros(int(2.6 * SR))
    place(buf, bell(81, 2.6, .5), 0)
    place(buf, bell(88, 2.4, .32), .16)
    return finish(buf, .35, 2.0, 2.6, .6)


def sfx_reveal():
    buf = np.zeros(int(4.0 * SR))
    place(buf, pad([50, 62, 66, 69, 73, 76], 3.2, 1.0), 0)
    for i, m in enumerate([62, 66, 69, 73, 76, 78, 81, 85, 88]):
        place(buf, harp(m, 2.6, .28), .5 + i * .07)
    place(buf, bell(93, 3.0, .25), 1.15)
    place(buf, bell(86, 3.0, .2), 1.2)
    return finish(buf, .42, 2.6, 4.0, .85)


def sfx_hidden():
    buf = np.zeros(int(4.6 * SR))
    for i, m in enumerate([69, 74, 78, 81, 86, 90, 93, 98]):
        place(buf, bell(m, 2.4, .3), i * .08)
    place(buf, pad([50, 57, 62, 66, 69, 76], 3.6, 1.1), .3)
    for i, m in enumerate([86, 90, 93, 98, 102]):
        place(buf, music_box(m, 1.8, .3), 1.0 + i * .1)
    return finish(buf, .45, 2.8, 4.6, .9)


def main():
    os.makedirs(OUT, exist_ok=True)
    print("BGM / SFX ->", OUT)
    write_mp3(os.path.join(OUT, "bgm-waltz.mp3"), make_bgm(), 128)
    for name, fn in [("click", sfx_click), ("select", sfx_select), ("start", sfx_start),
                     ("chapter", sfx_chapter), ("reveal", sfx_reveal), ("hidden", sfx_hidden)]:
        write_mp3(os.path.join(OUT, f"sfx-{name}.mp3"), fn(), 128)


if __name__ == "__main__":
    sys.exit(main())
