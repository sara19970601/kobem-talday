import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {Background} from '../components/Background';
import {TalkingBook} from '../components/TalkingBook';
import {TalkingPencil} from '../components/TalkingPencil';
import {AnimatedText} from '../components/AnimatedText';
import {C, FONT_DISPLAY, SCENES} from '../theme';
import {blink, bob, clamp, ease, easeOut, lerp, pop, squash} from '../lib/anim';
import {mouthAt} from '../lib/lipsync';

const FROM = SCENES.s1.from;
const PENCIL_JUMP = 38; // takes off (off-screen right)
const PENCIL_LAND = 54;

/** The desk: wall decor, desk top, the sleeping book that wakes up, the pencil jumping in. */
export const Scene1: React.FC = () => {
	const f = useCurrentFrame();
	const g = f + FROM;

	// desk slides up, wall items pop in
	const desk = pop(f, 0, {damping: 14, stiffness: 90});
	const clock = pop(f, 8);
	const shelf = pop(f, 12);

	// --- book: drops onto the desk asleep, wakes up at frame 36
	const bookIn = pop(f, 6, {damping: 10, stiffness: 120});
	const bookY = lerp(-700, 0, bookIn);
	const awake = f >= 36;
	const bs = squash(f, 16);
	const wake = pop(f, 36, {damping: 8, stiffness: 200});
	const eyes = awake ? Math.min(wake * 1.3, 1) * blink(f, 2, [47, 53]) : 0;
	const pencilHere = f >= PENCIL_LAND - 4;
	const bookLook = f < 58 ? Math.sin((f - 36) / 5) * 0.6 * (awake ? 1 : 0) : 0.85;
	const bookMouth = mouthAt(g, 'book');

	// --- pencil: arcs in from the right, lands, then talks
	const jt = interpolate(f, [PENCIL_JUMP, PENCIL_LAND], [0, 1], clamp);
	const px = lerp(1260, 880, jt);
	const pyArc = -Math.sin(jt * Math.PI) * 360;
	const ps = squash(f, PENCIL_LAND);
	const pm = mouthAt(g, 'pencil');
	const talkBounce = pm.talking ? Math.abs(Math.sin(f / 4.5)) * -10 : 0;
	const spin = f < PENCIL_LAND ? (1 - jt) * -40 : 0;
	// gestures: wave at the book, then open both arms to the viewer
	const armL = f < 120 ? 40 + bob(f, 14, 30) : 115 + bob(f, 10, 18);
	const armR = f < 120 ? 150 + bob(f, 8, 22) : 120 + bob(f, 10, 18, 1);

	// heading
	const zzz = interpolate(f, [12, 36], [0, 1], clamp) * (awake ? interpolate(f, [36, 40], [1, 0], clamp) : 1);

	return (
		<Background bg="#BFEFE6" blobs={[C.turquoiseSoft, '#9FE3D7']} decoOpacity={0.35}>
			{/* wall: clock + shelf with plant */}
			<div style={{position: 'absolute', left: 120, top: 520, transform: `scale(${clock})`}}>
				<svg width={150} height={150} viewBox="-75 -75 150 150">
					<circle r={64} fill={C.white} stroke={C.navy} strokeWidth={8} />
					{[0, 1, 2, 3].map((i) => (
						<circle key={i} cx={Math.cos((i * Math.PI) / 2) * 48} cy={Math.sin((i * Math.PI) / 2) * 48} r={5} fill={C.navy} />
					))}
					<line x1={0} y1={0} x2={0} y2={-38} stroke={C.navy} strokeWidth={7} strokeLinecap="round" transform={`rotate(${f * 6})`} />
					<line x1={0} y1={0} x2={26} y2={0} stroke={C.coral} strokeWidth={7} strokeLinecap="round" transform={`rotate(${f * 0.5 - 30})`} />
				</svg>
			</div>
			<div style={{position: 'absolute', right: 70, top: 470, transform: `translateY(${(1 - shelf) * -60}px)`, opacity: shelf}}>
				<svg width={260} height={230} viewBox="0 0 260 230">
					<rect x={10} y={190} width={240} height={18} rx={6} fill={C.coral} stroke={C.navy} strokeWidth={6} />
					<path d="M 70 190 L 62 140 L 128 140 L 120 190 Z" fill={C.yellow} stroke={C.navy} strokeWidth={6} strokeLinejoin="round" />
					<g transform={`rotate(${bob(f, 50, 4)} 95 140)`} stroke={C.navy} strokeWidth={5} fill={C.turquoise}>
						<path d="M 95 140 Q 60 100 66 60 Q 96 90 95 140 Z" />
						<path d="M 95 140 Q 130 96 128 52 Q 96 88 95 140 Z" />
						<path d="M 95 140 Q 96 80 95 30 Q 84 90 95 140 Z" fill={C.turquoiseDeep} />
					</g>
					<rect x={160} y={120} width={30} height={70} rx={4} fill={C.navy} />
					<rect x={194} y={130} width={26} height={60} rx={4} fill={C.turquoise} stroke={C.navy} strokeWidth={5} />
				</svg>
			</div>

			{/* desk */}
			<div style={{position: 'absolute', left: 0, top: lerp(1920, 1010, desk), width: 1080, height: 1000}}>
				<svg width={1080} height={1000} viewBox="0 0 1080 1000">
					<path d="M 40 0 L 1040 0 L 1120 230 L -40 230 Z" fill={C.coral} stroke={C.navy} strokeWidth={8} strokeLinejoin="round" />
					<path d="M -40 230 L 1120 230 L 1120 1000 L -40 1000 Z" fill={C.coralDeep} stroke={C.navy} strokeWidth={8} />
					<path d="M -40 262 L 1120 262" stroke={C.navy} strokeWidth={4} opacity={0.25} />
					<rect x={90} y={640} width={900} height={250} rx={28} fill="none" stroke={C.navy} strokeWidth={6} opacity={0.3} />
					<rect x={460} y={700} width={160} height={26} rx={13} fill={C.navy} opacity={0.35} />
					<path d="M 120 40 L 330 22 L 350 110 L 136 128 Z" fill={C.white} stroke={C.navy} strokeWidth={5} opacity={0.95} />
					<path d="M 150 60 L 300 48 M 156 84 L 290 72" stroke={C.navySoft} strokeWidth={5} strokeLinecap="round" opacity={0.5} />
					<rect x={760} y={150} width={240} height={22} rx={6} fill={C.yellow} stroke={C.navy} strokeWidth={5} transform="rotate(-6 880 160)" />
				</svg>
			</div>

			{/* book (asleep → awake) */}
			<div
				style={{
					position: 'absolute',
					left: 400 - 290,
					top: 690 + bookY,
					transform: `scale(${bs.sx}, ${bs.sy})`,
					transformOrigin: '50% 100%',
				}}
			>
				<TalkingBook
					width={580}
					eyesOpen={eyes}
					sleepy={!awake}
					lookX={bookLook}
					lookY={awake ? -0.1 : 0}
					brows={awake ? lerp(0.9, 0.3, ease(f, 50, 20)) : -0.2}
					surprise={awake && f < 58 ? 1 : 0}
					mouth={bookMouth}
					smile={pencilHere ? 0.9 : 0.4}
					armL={awake ? lerp(20, 70, wake) + (f < 58 ? bob(f, 10, 12) : 0) : 15}
					armR={awake ? lerp(20, 70, wake) + (f < 58 ? bob(f, 10, 12, 2) : 0) : 15}
				/>
			</div>

			{/* sleeping z's */}
			{zzz > 0.01 &&
				[0, 1, 2].map((i) => {
					const t = ((f - 12 + i * 8) % 30) / 30;
					return (
						<div
							key={i}
							style={{
								position: 'absolute',
								left: 560 + t * 70 + i * 20,
								top: 760 - t * 160 - i * 20,
								fontFamily: FONT_DISPLAY,
								fontWeight: 800,
								fontSize: 44 + i * 10,
								color: C.navy,
								opacity: zzz * (1 - t),
							}}
						>
							z
						</div>
					);
				})}

			{/* "!" when the book wakes */}
			{awake && f < 70 && (
				<div
					style={{
						position: 'absolute',
						left: 590,
						top: 640,
						fontFamily: FONT_DISPLAY,
						fontWeight: 900,
						fontSize: 120,
						color: C.coral,
						WebkitTextStroke: `6px ${C.navy}`,
						paintOrder: 'stroke fill',
						transform: `scale(${pop(f, 37)}) rotate(12deg)`,
						opacity: interpolate(f, [60, 70], [1, 0], clamp),
					}}
				>
					!
				</div>
			)}

			{/* pencil */}
			{f >= PENCIL_JUMP && (
				<div
					style={{
						position: 'absolute',
						left: px - 140,
						top: 1180 - 523 + pyArc + talkBounce,
						transform: `rotate(${spin}deg)`,
						transformOrigin: '50% 100%',
					}}
				>
					<TalkingPencil
						height={523}
						mouth={pm}
						sx={ps.sx}
						sy={ps.sy}
						lean={pm.talking ? bob(f, 24, 5) - 4 : -4}
						eyesOpen={blink(f, 5)}
						lookX={f < 120 ? -0.8 : 0}
						lookY={-0.05}
						brows={pm.talking ? 0.4 + bob(f, 20, 0.4) : 0.2}
						browTilt={8}
						armL={armL}
						armR={armR}
						legs={f < PENCIL_LAND ? 1 : 0}
					/>
				</div>
			)}

			{/* heading: ОҚЫДЫҢ БА? */}
			<div style={{position: 'absolute', top: 210, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
				<div style={{position: 'relative', padding: '20px 44px 34px'}}>
					<div
						style={{
							position: 'absolute',
							inset: 0,
							background: C.yellow,
							borderRadius: 28,
							border: `6px solid ${C.navy}`,
							transform: `scaleX(${easeOut(f, 70, 14)}) rotate(-2deg)`,
							transformOrigin: '0% 50%',
							boxShadow: `10px 12px 0 ${C.navy}`,
						}}
					/>
					<AnimatedText text="ОҚЫДЫҢ БА?" mode="pop" delay={74} stagger={2} size={84} color={C.navy} weight={900} lineHeight={1.15} style={{position: 'relative'}} />
				</div>
			</div>
		</Background>
	);
};

export const S1_LAND = PENCIL_LAND;
export const S1_FROM = FROM;
