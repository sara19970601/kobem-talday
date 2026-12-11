import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, interpolate, staticFile} from 'remotion';
import {C, DURATION, SCENES, loadFonts} from './theme';
import {MIX} from './config';
import {LINES, lineDuration} from './lib/lipsync';
import {clamp} from './lib/anim';
import {Subtitles} from './components/Subtitles';
import {StripeWipe} from './components/Transition';
import {Scene1, S1_LAND} from './scenes/Scene1';
import {Scene2, S2_HOP_LANDINGS} from './scenes/Scene2';
import {Scene3} from './scenes/Scene3';
import {Scene4, S4_POPS} from './scenes/Scene4';
import {Scene5, S5_LANDINGS} from './scenes/Scene5';
import {Scene6, S6_POPS} from './scenes/Scene6';

type Sfx = 'pop' | 'bounce' | 'page' | 'whoosh' | 'magic' | 'shimmer';

/** Every sound effect cue on the global timeline (frame, effect, relative volume). */
const SFX: [number, Sfx, number][] = [
	// scene 1 — desk
	[12, 'page', 0.9],
	[38, 'pop', 0.7],
	[S1_LAND, 'bounce', 1],
	[74, 'pop', 0.6],
	[92, 'pop', 0.45],
	// scene 2 — question marks + hopping
	...S2_HOP_LANDINGS.map((f): [number, Sfx, number] => [SCENES.s2.from + f, 'bounce', 0.55]),
	...[12, 26, 40, 56, 72, 88, 104, 118].map((f): [number, Sfx, number] => [SCENES.s2.from + f, 'pop', 0.45]),
	// scene 3 — the book opens, a world emerges
	[SCENES.s3.from + 4, 'page', 1],
	[SCENES.s3.from + 12, 'page', 0.9],
	[SCENES.s3.from + 20, 'page', 0.8],
	[SCENES.s3.from + 26, 'magic', 0.9],
	[SCENES.s3.from + 100, 'shimmer', 0.35],
	// scene 4 — typography
	...S4_POPS.map((f): [number, Sfx, number] => [SCENES.s4.from + f, 'pop', 0.65]),
	// scene 5
	...S5_LANDINGS.map((f): [number, Sfx, number] => [SCENES.s5.from + f, 'bounce', 0.6]),
	// scene 6 — final reveal
	[SCENES.s6.from + 2, 'page', 0.9],
	[SCENES.s6.from + 6, 'shimmer', 0.7],
	...S6_POPS.map((f): [number, Sfx, number] => [SCENES.s6.from + f, 'pop', 0.6]),
	// whooshes under every wipe
	...[SCENES.s2.from, SCENES.s3.from, SCENES.s4.from, SCENES.s5.from, SCENES.s6.from].map(
		(f): [number, Sfx, number] => [f - 11, 'whoosh', 0.7],
	),
];

/** Music ducks under every spoken line (with short ramps). */
const musicVolume = (f: number) => {
	let duck = 0;
	for (const l of LINES) {
		const s = l.start;
		const e = l.start + lineDuration(l);
		duck = Math.max(duck, interpolate(f, [s - 8, s, e, e + 10], [0, 1, 1, 0], clamp));
	}
	const base = MIX.music - (MIX.music - MIX.musicDucked) * duck;
	return base * interpolate(f, [0, 10, DURATION - 30, DURATION], [0, 1, 1, 0], clamp);
};

const WIPES: {at: number; colors: [string, string, string]; dir: 1 | -1}[] = [
	{at: SCENES.s2.from, colors: [C.coral, C.yellow, C.navy], dir: 1},
	{at: SCENES.s3.from, colors: [C.yellow, C.turquoise, C.navy], dir: -1},
	{at: SCENES.s4.from, colors: [C.turquoise, C.coral, C.yellow], dir: 1},
	{at: SCENES.s5.from, colors: [C.coral, C.turquoise, C.navy], dir: -1},
	{at: SCENES.s6.from, colors: [C.turquoise, C.coral, C.yellow], dir: 1},
];

export const Video: React.FC = () => {
	const [handle] = useState(() => delayRender('Loading fonts'));
	useEffect(() => {
		loadFonts()
			.then(() => continueRender(handle))
			.catch((err) => {
				console.error(err);
				continueRender(handle);
			});
	}, [handle]);

	return (
		<AbsoluteFill style={{backgroundColor: C.white}}>
			<Sequence from={SCENES.s1.from} durationInFrames={SCENES.s1.dur} name="Scene 1 — desk">
				<Scene1 />
			</Sequence>
			<Sequence from={SCENES.s2.from} durationInFrames={SCENES.s2.dur} name="Scene 2 — questions">
				<Scene2 />
			</Sequence>
			<Sequence from={SCENES.s3.from} durationInFrames={SCENES.s3.dur} name="Scene 3 — literary world">
				<Scene3 />
			</Sequence>
			<Sequence from={SCENES.s4.from} durationInFrames={SCENES.s4.dur} name="Scene 4 — concepts">
				<Scene4 />
			</Sequence>
			<Sequence from={SCENES.s5.from} durationInFrames={SCENES.s5.dur} name="Scene 5 — you can too">
				<Scene5 />
			</Sequence>
			<Sequence from={SCENES.s6.from} durationInFrames={SCENES.s6.dur} name="Scene 6 — book reveal">
				<Scene6 />
			</Sequence>

			<Subtitles />
			{WIPES.map((w) => (
				<StripeWipe key={w.at} at={w.at} colors={w.colors} dir={w.dir} />
			))}

			{/* ---------------- audio ---------------- */}
			<Audio src={staticFile('audio/music/music.wav')} volume={musicVolume} />
			{LINES.map((l) => (
				<Sequence key={l.id} from={l.start} durationInFrames={l.maxFrames + 10} name={`VO ${l.id}`}>
					<Audio src={staticFile(`audio/voice/${l.id}.wav`)} volume={MIX.voice} />
				</Sequence>
			))}
			{SFX.map(([f, name, vol], i) => (
				<Sequence key={`${name}-${f}-${i}`} from={f} durationInFrames={60} name={`SFX ${name}`}>
					<Audio src={staticFile(`audio/sfx/${name}.wav`)} volume={vol * MIX.sfx} />
				</Sequence>
			))}
		</AbsoluteFill>
	);
};
