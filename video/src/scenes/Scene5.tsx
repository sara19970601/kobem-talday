import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {Background} from '../components/Background';
import {TalkingBook} from '../components/TalkingBook';
import {TalkingPencil} from '../components/TalkingPencil';
import {Sparkle} from '../components/Props';
import {C, SCENES} from '../theme';
import {blink, bob, clamp, ease, lerp, pop, squash} from '../lib/anim';
import {mouthAt} from '../lib/lipsync';

const FROM = SCENES.s5.from;
const JUMP = 80;
const LAND = 96;
export const S5_LANDINGS = [8, LAND];

const CONFETTI = Array.from({length: 46}, (_, i) => ({
	a: (i / 46) * Math.PI * 2 + Math.sin(i * 7.1) * 0.3,
	v: 14 + (i * 37) % 13,
	c: [C.coral, C.turquoise, C.yellow, C.navy][i % 4],
	w: 14 + (i % 3) * 6,
	spin: (i % 2 ? 1 : -1) * (8 + (i % 5) * 3),
}));

const Confetti: React.FC<{f: number; at: number; x: number; y: number}> = ({f, at, x, y}) => {
	const t = f - at;
	if (t < 0 || t > 50) return null;
	return (
		<>
			{CONFETTI.map((c, i) => {
				const px = x + Math.cos(c.a) * c.v * t * 1.4;
				const py = y + Math.sin(c.a) * c.v * t * 1.2 + 0.55 * t * t;
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: px,
							top: py,
							width: c.w,
							height: c.w * 0.55,
							background: c.c,
							borderRadius: 3,
							transform: `rotate(${t * c.spin}deg)`,
							opacity: interpolate(t, [36, 50], [1, 0], clamp),
						}}
					/>
				);
			})}
		</>
	);
};

export const Scene5: React.FC = () => {
	const f = useCurrentFrame();
	const g = f + FROM;
	const pm = mouthAt(g, 'pencil');

	// entrances
	const bookIn = pop(f, 0, {damping: 12, stiffness: 110});
	const pjt = interpolate(f, [-6, 8], [0, 1], clamp);
	// celebration jump near the end of the line
	const jt = interpolate(f, [JUMP, LAND], [0, 1], clamp);
	const jumpH = Math.sin(jt * Math.PI) * 170;
	const celebrate = f >= JUMP - 4;
	const ps = f < 30 ? squash(f, 8) : squash(f, LAND);
	const bs = squash(f, LAND + 2);
	const bookHop = Math.sin(interpolate(f, [JUMP + 2, LAND + 2], [0, 1], clamp) * Math.PI) * 90;

	// gestures
	const point = ease(f, 12, 8) * (1 - ease(f, JUMP - 6, 6));
	const pArmL = celebrate ? 160 + bob(f, 6, 12) : lerp(40, 70, point) + bob(f, 18, 10);
	const pArmR = celebrate ? 160 + bob(f, 6, 12, 1) : lerp(30, 95, point) + bob(f, 9, 6); // pointing at you
	const bArmL = celebrate ? 155 + bob(f, 7, 12) : 60 + bob(f, 20, 10);
	const bArmR = celebrate ? 155 + bob(f, 7, 12, 2) : 130 + bob(f, 7, 22); // waving
	const rays = f * 0.35;

	return (
		<Background bg={C.white} blobs={[C.yellowSoft, C.turquoiseSoft]} decoOpacity={0.4}>
			{/* rotating sunburst */}
			<svg width={1080} height={1920} style={{position: 'absolute'}}>
				<g transform={`translate(540 860) rotate(${rays}) scale(${ease(f, 0, 16)})`}>
					{Array.from({length: 16}).map((_, i) => (
						<path key={i} d="M 0 0 L -70 -1200 L 70 -1200 Z" fill={C.yellow} opacity={0.22} transform={`rotate(${i * 22.5})`} />
					))}
				</g>
				<ellipse cx={540} cy={1205} rx={500 * bookIn} ry={92 * bookIn} fill={C.coral} />
				<ellipse cx={540} cy={1205} rx={380 * bookIn} ry={60 * bookIn} fill={C.coralDeep} opacity={0.35} />
			</svg>

			{/* sparkles around */}
			{[{x: 160, y: 420, at: 14}, {x: 930, y: 380, at: 22}, {x: 540, y: 300, at: 30}, {x: 880, y: 560, at: 40}, {x: 210, y: 620, at: 50}].map((s, i) => (
				<div key={i} style={{position: 'absolute', left: s.x, top: s.y, transform: `translate(-50%,-50%) scale(${pop(f, s.at) * (0.8 + 0.3 * Math.sin(f / 5 + i))}) rotate(${f * 2}deg)`}}>
					<Sparkle size={70} color={i % 2 ? C.turquoise : C.coral} />
				</div>
			))}

			{/* book */}
			<div
				style={{
					position: 'absolute',
					left: 375 - 280 + (1 - bookIn) * -600,
					top: 1215 - 490 - bookHop,
					transform: `scale(${bs.sx}, ${bs.sy}) rotate(${bob(f, 30, 2)}deg)`,
					transformOrigin: '50% 100%',
				}}
			>
				<TalkingBook
					width={560}
					eyesOpen={blink(f, 11)}
					lookX={f < 12 ? 0.6 : 0}
					lookY={0.05}
					brows={celebrate ? 1 : 0.6}
					smile={1}
					surprise={0}
					mouth={celebrate ? {shape: 2, open: 1, talking: false} : {shape: 0, open: 0, talking: false}}
					armL={bArmL}
					armR={bArmR}
				/>
			</div>

			{/* pencil */}
			<div
				style={{
					position: 'absolute',
					left: lerp(1300, 830, pjt) - 150,
					top: 1210 - 560 - jumpH - (f < 8 ? Math.sin(pjt * Math.PI) * 260 : 0) + (pm.talking ? -Math.abs(Math.sin(f / 4.5)) * 8 : 0),
					transformOrigin: '50% 100%',
				}}
			>
				<TalkingPencil
					height={560}
					mouth={pm}
					sx={ps.sx}
					sy={ps.sy}
					lean={celebrate ? bob(f, 10, 6) : -6 + bob(f, 26, 4)}
					eyesOpen={blink(f, 12)}
					lookX={0}
					lookY={0.05}
					brows={0.5 + (pm.talking ? bob(f, 16, 0.3) : 0)}
					smile={1}
					armL={pArmL}
					armR={pArmR}
					legs={jt > 0 && jt < 1 ? 1 : 0}
				/>
			</div>

			<Confetti f={f} at={LAND - 2} x={540} y={760} />
			<Confetti f={f} at={4} x={540} y={420} />
		</Background>
	);
};
