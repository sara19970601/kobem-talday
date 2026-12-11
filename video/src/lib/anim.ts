import {Easing, interpolate, spring} from 'remotion';
import {FPS} from '../theme';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** 0→1 spring starting at `delay`. */
export const pop = (frame: number, delay = 0, cfg: {damping?: number; stiffness?: number; mass?: number} = {}) =>
	spring({frame: frame - delay, fps: FPS, config: {damping: 11, stiffness: 140, mass: 0.8, ...cfg}});

/** Smooth 0→1 over [start, start+dur]. */
export const ease = (frame: number, start: number, dur: number, easing = Easing.bezier(0.65, 0, 0.35, 1)) =>
	interpolate(frame, [start, start + dur], [0, 1], {...clamp, easing});

export const easeOut = (frame: number, start: number, dur: number) =>
	ease(frame, start, dur, Easing.bezier(0.16, 1, 0.3, 1));

export const easeIn = (frame: number, start: number, dur: number) =>
	ease(frame, start, dur, Easing.bezier(0.7, 0, 0.84, 0));

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Gentle periodic float. */
export const bob = (frame: number, period = 60, amp = 1, phase = 0) =>
	Math.sin(((frame / period) * Math.PI * 2) + phase) * amp;

/** Natural blinking: returns 1 = open, 0 = closed. Deterministic per `seed`. */
export const blink = (frame: number, seed = 0, extra: number[] = []) => {
	const times: number[] = [...extra];
	let t = 18 + (seed * 13) % 37;
	while (t < 1000) {
		times.push(t);
		// pseudo-random gaps between 55 and 110 frames, occasional double blink
		const r = Math.abs(Math.sin((t + seed * 7.3) * 12.9898) * 43758.5453) % 1;
		t += r > 0.85 ? 9 : 55 + Math.floor(r * 55);
	}
	let v = 1;
	for (const s of times) {
		const d = frame - s;
		if (d >= 0 && d < 7) {
			v = Math.min(v, d < 2 ? 1 - d / 2 : d < 4 ? 0 : (d - 3) / 3);
		}
	}
	return Math.max(0, Math.min(1, v));
};

/** Squash & stretch scale for a hop with ground contact at `land`. */
export const squash = (frame: number, land: number) => {
	const d = frame - land;
	if (d < -6 || d > 14) return {sx: 1, sy: 1};
	if (d < 0) return {sx: 0.94, sy: 1.08}; // stretched in the air
	const s = Math.exp(-d / 4) * Math.cos(d * 0.9) * 0.22;
	return {sx: 1 + s, sy: 1 - s};
};

export const seconds = (s: number) => Math.round(s * FPS);
