import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION = 900; // 30 s

/** Scene boundaries on the global timeline (frames). */
export const SCENES = {
	s1: {from: 0, dur: 150},
	s2: {from: 150, dur: 150},
	s3: {from: 300, dur: 180},
	s4: {from: 480, dur: 210},
	s5: {from: 690, dur: 120},
	s6: {from: 810, dur: 90},
} as const;

export const C = {
	yellow: '#FFC83D',
	yellowDeep: '#F5A623',
	yellowSoft: '#FFE08A',
	turquoise: '#22C3B0',
	turquoiseDeep: '#13998B',
	turquoiseSoft: '#A8EDE3',
	coral: '#FF6B4A',
	coralDeep: '#E04E2E',
	coralSoft: '#FFB4A0',
	navy: '#16244A',
	navyDeep: '#0D1733',
	navySoft: '#2E4275',
	white: '#FFF8EC',
	paper: '#FFFDF7',
	ink: '#16244A',
	skin: '#F3C29B',
	skinShade: '#E2A47B',
} as const;

export const FONT_DISPLAY = 'Unbounded, Montserrat, sans-serif';
export const FONT_BODY = 'Montserrat, sans-serif';

// Unicode ranges as published by Fontsource. Kazakh letters (ә ғ қ ң ө ү һ) live in cyrillic-ext,
// і and ұ in cyrillic, «» in latin.
const RANGES = {
	latin:
		'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
	cyrillic: 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116',
	'cyrillic-ext': 'U+0460-052F,U+1C80-1C8A,U+20B4,U+2DE0-2DFF,U+A640-A69F,U+FE2E-FE2F',
};

let fontsPromise: Promise<unknown> | null = null;
export const loadFonts = () => {
	if (fontsPromise) return fontsPromise;
	const jobs: Promise<void>[] = [];
	for (const [subset, range] of Object.entries(RANGES)) {
		jobs.push(
			loadFont({
				family: 'Unbounded',
				url: staticFile(`fonts/unbounded-${subset}-wght-normal.woff2`),
				weight: '200 900',
				unicodeRange: range,
			}),
			loadFont({
				family: 'Montserrat',
				url: staticFile(`fonts/montserrat-${subset}-wght-normal.woff2`),
				weight: '100 900',
				unicodeRange: range,
			}),
			loadFont({
				family: 'Montserrat',
				url: staticFile(`fonts/montserrat-${subset}-wght-italic.woff2`),
				weight: '100 900',
				style: 'italic',
				unicodeRange: range,
			}),
		);
	}
	fontsPromise = Promise.all(jobs);
	return fontsPromise;
};
