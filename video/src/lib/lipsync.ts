import dialogue from '../data/dialogue.json';
import lipsyncRaw from '../data/lipsync.json';

export type Speaker = 'book' | 'pencil' | 'narrator';
export type Line = (typeof dialogue.lines)[number];
type Lip = {durationFrames: number; env: number[]; words: {word: string; start: number; end: number}[]};
const lipsync = lipsyncRaw as unknown as Record<string, Lip | undefined>;

export const LINES: Line[] = dialogue.lines;

/** 0 closed · 1 partially open · 2 fully open  (+ continuous openness 0..1) */
export type Mouth = {shape: 0 | 1 | 2; open: number; talking: boolean};

const VOWELS = /[аәеиоөұүыіэюяуАӘЕИОӨҰҮЫІЭЮЯУ]/g;

/** Syllable-based fallback when no audio analysis exists: one open/close cycle per vowel. */
const syllableOpen = (line: Line, local: number) => {
	const n = (line.text.match(VOWELS) || []).length || 1;
	const len = line.maxFrames - 8;
	if (local < 0 || local >= len) return 0;
	const p = (local / len) * n;
	const k = Math.floor(p);
	const f = p - k;
	// pauses at punctuation-ish positions: every ~7 syllables a short rest
	if (k % 7 === 6 && f > 0.4) return 0;
	return Math.sin(f * Math.PI) * (0.65 + 0.35 * Math.abs(Math.sin(k * 2.3)));
};

export const lineDuration = (line: Line) => lipsync[line.id]?.durationFrames ?? line.maxFrames - 8;

export const activeLine = (frame: number, speaker?: Speaker) =>
	LINES.find((l) => (!speaker || l.speaker === speaker) && frame >= l.start && frame < l.start + lineDuration(l));

export const mouthAt = (frame: number, speaker: Speaker): Mouth => {
	const line = activeLine(frame, speaker);
	if (!line) return {shape: 0, open: 0, talking: false};
	const local = frame - line.start;
	const lip = lipsync[line.id];
	const open = lip ? lip.env[Math.min(local, lip.env.length - 1)] ?? 0 : syllableOpen(line, local);
	const shape: 0 | 1 | 2 = open < 0.28 ? 0 : open < 0.62 ? 1 : 2;
	return {shape, open, talking: true};
};

export const wordsFor = (line: Line) => {
	const lip = lipsync[line.id];
	if (lip) return lip.words;
	const words = line.text.split(' ');
	const total = words.reduce((a, w) => a + w.length + 1.5, 0);
	let acc = 0;
	const len = line.maxFrames - 8;
	return words.map((w) => {
		const start = Math.round((acc / total) * len);
		acc += w.length + 1.5;
		return {word: w, start, end: Math.round((acc / total) * len)};
	});
};
