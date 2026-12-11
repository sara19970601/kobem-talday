import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {Background} from '../components/Background';
import {TalkingBook} from '../components/TalkingBook';
import {TalkingPencil} from '../components/TalkingPencil';
import {QuestionMark} from '../components/Props';
import {C, SCENES} from '../theme';
import {blink, bob, clamp, ease, lerp, pop, squash} from '../lib/anim';
import {LINES, mouthAt, wordsFor} from '../lib/lipsync';

const FROM = SCENES.s2.from;

// Pencil hops around the book on an ellipse (sin > 0 = in front of the book).
const HOP_START = 2;
const HOP_LEN = 14;
const HOPS = 7;
const THETA_END = -3.2 * Math.PI; // ends front-left
export const S2_HOP_LANDINGS = Array.from({length: HOPS}, (_, i) => HOP_START + (i + 1) * HOP_LEN);
const ELL = {cx: 540, cy: 1132, rx: 440, ry: 96};

const pencilPos = (f: number) => {
	const t = interpolate(f, [HOP_START, HOP_START + HOPS * HOP_LEN], [0, HOPS], clamp);
	const k = Math.floor(Math.min(t, HOPS - 0.0001));
	const local = t - k; // 0..1 inside a hop
	const theta = lerp(0, THETA_END, (k + local) / HOPS);
	const hopping = t < HOPS;
	const height = hopping ? Math.sin(local * Math.PI) * 150 : 0;
	return {
		x: ELL.cx + ELL.rx * Math.cos(theta),
		y: ELL.cy + ELL.ry * Math.sin(theta) - height,
		depth: Math.sin(theta),
		hopping,
		facing: -Math.sin(theta) > 0 ? 1 : -1,
	};
};

const QMARKS: {x: number; y: number; size: number; color: string; at: number}[] = [
	{x: 170, y: 330, size: 150, color: C.coral, at: 12},
	{x: 905, y: 310, size: 135, color: C.yellow, at: 26},
	{x: 540, y: 250, size: 100, color: C.turquoise, at: 40},
	{x: 330, y: 470, size: 88, color: C.yellow, at: 56},
	{x: 760, y: 460, size: 100, color: C.coral, at: 72},
	{x: 110, y: 540, size: 80, color: C.turquoise, at: 88},
	{x: 990, y: 640, size: 96, color: C.turquoise, at: 104},
	{x: 450, y: 400, size: 64, color: C.coral, at: 118},
];

const BOOK_LINE = LINES.find((l) => l.id === 's2_book')!;
const split = (() => {
	const w = wordsFor(BOOK_LINE);
	const i = w.findIndex((x) => x.word.includes('?'));
	return BOOK_LINE.start - FROM + (i >= 0 ? w[i].end : 60);
})();

export const Scene2: React.FC = () => {
	const f = useCurrentFrame();
	const g = f + FROM;
	const p = pencilPos(f);
	const ps = S2_HOP_LANDINGS.reduce((acc, land) => {
		const s = squash(f, land);
		return Math.abs(s.sx - 1) > Math.abs(acc.sx - 1) ? s : acc;
	}, {sx: 1, sy: 1});
	const bm = mouthAt(g, 'book');
	const speaking = bm.talking || (f > 20 && f < 146);
	const second = f >= split;

	// book face
	const lookAtPencil = Math.max(-1, Math.min(1, (p.x - 540) / 420));
	const lookX = f < 20 ? lookAtPencil : lerp(lookAtPencil, 0, ease(f, 20, 8));
	const brows = !speaking ? 0.3 : second ? lerp(0.8, -0.35, ease(f, split - 4, 8)) : 0.8 + bob(f, 30, 0.1);
	const browTilt = second ? -14 : 10;
	const armL = !speaking ? 30 : second ? 95 + bob(f, 16, 10) : 40 + bob(f, 20, 8);
	const armR = !speaking ? 30 : second ? 95 + bob(f, 16, 10, 2) : 120 + bob(f, 12, 14);
	const bookIn = pop(f, 0, {damping: 12});

	const pencilScale = 0.78 + 0.12 * (p.depth + 1) / 2;
	const pencil = (
		<div
			style={{
				position: 'absolute',
				left: p.x - 115 * pencilScale,
				top: p.y - 430 * pencilScale,
				transformOrigin: '50% 100%',
			}}
		>
			<TalkingPencil
				height={430 * pencilScale}
				sx={ps.sx}
				sy={ps.sy}
				lean={p.hopping ? p.facing * -12 : bob(f, 30, 3)}
				legs={p.hopping ? Math.sin(f / 2) : 0}
				eyesOpen={blink(f, 9)}
				lookX={p.hopping ? p.facing * 0.7 : 0.8}
				lookY={p.hopping ? 0 : -0.2}
				brows={p.hopping ? 0.6 : -0.1}
				browTilt={p.hopping ? 0 : -12}
				smile={p.hopping ? 1 : 0.2}
				armL={p.hopping ? 150 + bob(f, 6, 20) : 60}
				armR={p.hopping ? 150 + bob(f, 6, 20, 1) : 168 + bob(f, 5, 8)} // scratching its head
			/>
		</div>
	);

	return (
		<Background bg="#FFF3DD" blobs={[C.yellowSoft, '#FFD9CC', C.turquoiseSoft]} decoOpacity={0.4}>
			{/* stage */}
			<svg width={1080} height={1920} style={{position: 'absolute'}}>
				<ellipse cx={540} cy={1150} rx={520 * bookIn} ry={140 * bookIn} fill={C.turquoise} opacity={0.9} />
				<ellipse cx={540} cy={1150} rx={420 * bookIn} ry={100 * bookIn} fill={C.turquoiseDeep} opacity={0.35} />
			</svg>

			{QMARKS.map((q, i) => {
				const s = pop(f, q.at, {damping: 8, stiffness: 180});
				if (f < q.at) return null;
				return (
					<QuestionMark
						key={i}
						size={q.size}
						color={q.color}
						scale={s}
						rotate={bob(f, 40 + i * 5, 14, i) + (1 - s) * 90}
						style={{left: q.x + bob(f, 70, 10, i), top: q.y - (f - q.at) * 0.4}}
					/>
				);
			})}

			{p.depth < 0 && pencil}

			<div style={{position: 'absolute', left: 540 - 350, top: 1150 - 600 + (1 - bookIn) * 300, transformOrigin: '50% 100%', transform: `scale(${0.6 + 0.4 * bookIn}) rotate(${speaking ? bob(f, 40, 2) : 0}deg)`}}>
				<TalkingBook
					width={700}
					mouth={bm}
					eyesOpen={blink(f, 4)}
					lookX={lookX}
					lookY={speaking ? 0.05 : -0.1}
					brows={brows}
					browTilt={browTilt}
					smile={second ? 0.3 : 0.7}
					armL={armL}
					armR={armR}
				/>
			</div>

			{p.depth >= 0 && pencil}

			{/* pencil's little "hmm?" once it stops */}
			{f > 108 && (
				<div style={{position: 'absolute', left: 200, top: 730, transform: `scale(${pop(f, 110)})`, opacity: interpolate(f, [138, 146], [1, 0], clamp)}}>
					<QuestionMark size={70} color={C.yellow} rotate={bob(f, 20, 12)} />
				</div>
			)}
		</Background>
	);
};
