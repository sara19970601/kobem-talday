import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {TalkingBook} from '../components/TalkingBook';
import {Reader} from '../components/Reader';
import {Fragment, Heart, Magnifier, Sparkle, ThoughtBubble} from '../components/Props';
import {C, SCENES} from '../theme';
import {blink, bob, clamp, ease, easeOut, lerp, pop} from '../lib/anim';

const FROM = SCENES.s3.from;

// Where the book's gutter sits once the world has opened (screen coords)
const BOOK = {x: 620, y: 1040, w: 560};
const GUTTER = {x: BOOK.x, y: BOOK.y - 60};

/** An element that flies out of the book's gutter to its place, then floats. */
const Emerge: React.FC<{
	f: number;
	at: number;
	x: number;
	y: number;
	float?: number;
	depth?: number;
	rotate?: number;
	children: React.ReactNode;
}> = ({f, at, x, y, float = 14, depth = 1, rotate = 0, children}) => {
	if (f < at) return null;
	const p = pop(f, at, {damping: 13, stiffness: 90, mass: 1});
	const cx = lerp(GUTTER.x, x, p) + bob(f, 90 / depth, float * 0.6, x);
	const cy = lerp(GUTTER.y, y, p) + bob(f, 70 / depth, float, y);
	// parallax: deeper layers drift a little with the camera
	const par = (f - 60) * 0.12 * depth;
	return (
		<div
			style={{
				position: 'absolute',
				left: cx,
				top: cy - par,
				transform: `translate(-50%, -50%) scale(${0.2 + 0.8 * p}) rotate(${rotate + bob(f, 80, 3, x)}deg)`,
				opacity: Math.min(1, p * 2),
			}}
		>
			{children}
		</div>
	);
};

/** The fictional character: a traveller in a long coat, scarf in the wind, rim-lit. */
const Silhouette: React.FC<{f: number; height: number}> = ({f, height}) => {
	const wind = bob(f, 22, 8);
	return (
		<svg width={height * 0.7} height={height} viewBox="-70 -200 140 200" style={{overflow: 'visible'}}>
			<path
				d={`M -6 -150 Q 30 ${-150 + wind * 0.3} 62 ${-140 + wind} L 58 ${-128 + wind} Q 28 -136 0 -138 Z`}
				fill={C.coral}
				stroke={C.yellow}
				strokeWidth={2.5}
			/>
			<g fill={C.navyDeep} stroke={C.yellow} strokeWidth={3} strokeLinejoin="round">
				<circle cx={0} cy={-170} r={20} />
				<path d="M -26 -146 Q 0 -156 26 -146 L 40 -20 Q 0 -8 -40 -20 Z" />
				<path d="M -14 -20 L -18 0 L -4 0 L -2 -20 Z M 14 -20 L 18 0 L 4 0 L 2 -20 Z" />
				<path d="M -30 -134 Q -48 -90 -40 -60" fill="none" strokeWidth={10} stroke={C.navyDeep} />
				<path d="M 30 -134 Q 50 -100 60 -70" fill="none" strokeWidth={10} stroke={C.navyDeep} />
				<path d="M 60 -70 L 64 -2" strokeWidth={5} stroke={C.yellowSoft} />
			</g>
			<path d="M -18 -186 Q 0 -206 18 -186 L 24 -182 L -24 -182 Z" fill={C.navyDeep} stroke={C.yellow} strokeWidth={2.5} />
		</svg>
	);
};

const STARS = Array.from({length: 26}, (_, i) => ({
	x: (i * 337) % 1040 + 20,
	y: ((i * 211) % 760) + 60,
	r: 2 + (i % 4),
	ph: i * 1.3,
}));

export const Scene3: React.FC = () => {
	const f = useCurrentFrame();

	// --- phase A: dramatic opening (0–30)
	const jump = f < 14 ? -Math.sin((f / 14) * Math.PI) * 70 : 0;
	const flip = f < 2 ? 0 : f < 10 ? (f - 2) / 8 : f < 18 ? (f - 10) / 8 : f < 26 ? (f - 18) / 8 : 0;
	const glow = interpolate(f, [16, 34, 60, 180], [0, 1, 0.75, 0.6], clamp);
	const burst = easeOut(f, 24, 30);

	// --- camera: starts close on the book, pulls back as the world rises, then slowly pushes in
	const settle = ease(f, 22, 36);
	const bookScale = lerp(1.35, 1, settle);
	const bookY = lerp(860, BOOK.y, settle) + jump;
	const bookX = lerp(540, BOOK.x, settle);
	const cam = 1 + ease(f, 60, 120) * 0.05;
	const sky = ease(f, 18, 30);

	const readerIn = pop(f, 46, {damping: 14, stiffness: 90});
	const wow = f > 56 && f < 120;

	return (
		<AbsoluteFill style={{background: `linear-gradient(180deg, ${C.navyDeep} 0%, ${C.navy} 55%, ${C.navySoft} 100%)`, overflow: 'hidden'}}>
			<AbsoluteFill style={{transform: `scale(${cam})`, transformOrigin: '50% 60%'}}>
				{/* stars */}
				<svg width={1080} height={1920} style={{position: 'absolute', opacity: sky}}>
					{STARS.map((s, i) => (
						<circle key={i} cx={s.x} cy={s.y - f * 0.1} r={s.r * (0.6 + 0.4 * Math.abs(Math.sin(f / 12 + s.ph)))} fill={C.white} opacity={0.75} />
					))}
				</svg>

				{/* light rays from the gutter */}
				<svg width={1080} height={1920} style={{position: 'absolute', opacity: burst * 0.9}}>
					<g transform={`translate(${bookX} ${bookY - 60})`}>
						{Array.from({length: 11}).map((_, i) => {
							const a = -90 + (i - 5) * 13 + bob(f, 90, 3, i);
							const len = 1300 * burst;
							const w = 9;
							return (
								<path
									key={i}
									d={`M 0 0 L ${len * Math.cos(((a - w / 2) * Math.PI) / 180)} ${len * Math.sin(((a - w / 2) * Math.PI) / 180)} L ${len * Math.cos(((a + w / 2) * Math.PI) / 180)} ${len * Math.sin(((a + w / 2) * Math.PI) / 180)} Z`}
									fill={i % 2 ? C.yellow : C.turquoise}
									opacity={0.13}
								/>
							);
						})}
					</g>
				</svg>

				{/* moon */}
				<Emerge f={f} at={34} x={850} y={250} depth={0.4} float={6}>
					<svg width={190} height={190} viewBox="-95 -95 190 190">
						<circle r={86} fill={C.yellow} opacity={0.18} />
						<circle r={64} fill={C.yellow} stroke={C.navy} strokeWidth={6} />
						<circle cx={-18} cy={-14} r={12} fill={C.yellowDeep} opacity={0.6} />
						<circle cx={22} cy={18} r={8} fill={C.yellowDeep} opacity={0.6} />
					</svg>
				</Emerge>

				{/* hills + winding road */}
				<svg width={1080} height={1920} style={{position: 'absolute', transform: `translateY(${(1 - ease(f, 28, 30)) * 500}px)`}}>
					<path d="M -20 760 Q 200 600 420 700 Q 640 800 860 640 Q 980 570 1100 640 L 1100 2000 L -20 2000 Z" fill={C.turquoiseDeep} />
					<path d="M -20 840 Q 260 700 520 800 Q 760 880 1100 760 L 1100 2000 L -20 2000 Z" fill={C.turquoise} />
					<path d="M -20 1180 Q 300 1120 600 1170 Q 860 1210 1100 1150 L 1100 2000 L -20 2000 Z" fill={C.turquoiseDeep} opacity={0.35} />
					<path
						d={`M ${BOOK.x} 1000 Q 520 900 600 850 Q 700 790 560 740 Q 440 700 470 660`}
						fill="none"
						stroke={C.white}
						strokeWidth={22}
						strokeLinecap="round"
						strokeDasharray="600"
						strokeDashoffset={600 * (1 - ease(f, 40, 40))}
						opacity={0.9}
					/>
				</svg>

				{/* the fictional character on the hill + its thought bubble */}
				<Emerge f={f} at={42} x={330} y={560} depth={0.7} float={4}>
					<Silhouette f={f} height={300} />
				</Emerge>
				<Emerge f={f} at={56} x={180} y={300} depth={0.9} float={10}>
					<ThoughtBubble w={230} tail="right">
						<div style={{display: 'flex', gap: 14}}>
							{[0, 1, 2].map((i) => (
								<div key={i} style={{width: 22, height: 22, borderRadius: 11, background: C.navy, transform: `translateY(${bob(f, 18, 7, i * 1.2)}px)`}} />
							))}
						</div>
					</ThoughtBubble>
				</Emerge>

				{/* magnifying glass looking inside the character: a heart */}
				<Emerge f={f} at={70} x={lerp(620, 345, ease(f, 70, 50))} y={lerp(660, 600, ease(f, 70, 50))} depth={1.1} float={8} rotate={-12}>
					<Magnifier size={210} clipId="s3mag">
						<rect x={-90} y={-90} width={180} height={180} fill={C.navySoft} />
						<g transform={`scale(${1 + 0.08 * Math.sin(f / 4)})`}>
							<path d="M 0 45 C -60 5 -55 -45 -25 -45 C -10 -45 0 -35 0 -22 C 0 -35 10 -45 25 -45 C 55 -45 60 5 0 45 Z" fill={C.coral} stroke={C.navy} strokeWidth={6} />
						</g>
					</Magnifier>
				</Emerge>

				{/* floating text fragments */}
				<Emerge f={f} at={48} x={720} y={150} depth={1.2} rotate={-6}>
					<Fragment text="таңдау" color={C.white} size={42} />
				</Emerge>
				<Emerge f={f} at={60} x={880} y={470} depth={1} rotate={7}>
					<Fragment text="арман" color={C.yellowSoft} size={40} />
				</Emerge>
				<Emerge f={f} at={76} x={560} y={300} depth={0.8} rotate={4}>
					<Fragment text="ар-ождан" color={C.turquoiseSoft} size={38} />
				</Emerge>
				<Emerge f={f} at={90} x={160} y={140} depth={1.3} rotate={-8}>
					<Fragment text="үміт" color={C.coralSoft} size={38} />
				</Emerge>
				<Emerge f={f} at={104} x={900} y={720} depth={1.1} rotate={-5}>
					<Fragment text="қорқыныш" color={C.white} size={34} />
				</Emerge>

				{/* heart symbol */}
				<Emerge f={f} at={84} x={720} y={620} depth={1.4} float={12}>
					<div style={{transform: `scale(${1 + 0.12 * Math.max(0, Math.sin(f / 3.5))})`}}>
						<Heart size={110} />
					</div>
				</Emerge>

				{/* sparkles rising out of the pages */}
				{f > 24 &&
					Array.from({length: 14}).map((_, i) => {
						const life = 46;
						const t = ((f - 24 + i * 7) % life) / life;
						const x = bookX + Math.sin(i * 2.1) * 240 * t + Math.sin(f / 9 + i) * 10;
						const y = bookY - 80 - t * 520;
						return (
							<div key={i} style={{position: 'absolute', left: x, top: y, opacity: Math.sin(t * Math.PI), transform: `translate(-50%,-50%) rotate(${f * 4 + i * 30}deg)`}}>
								<Sparkle size={18 + (i % 4) * 8} color={i % 3 === 0 ? C.white : i % 3 === 1 ? C.yellow : C.turquoiseSoft} />
							</div>
						);
					})}

				{/* birds */}
				<svg width={1080} height={1920} style={{position: 'absolute', opacity: ease(f, 60, 20)}}>
					{[0, 1, 2].map((i) => {
						const x = -100 + ((f - 60) * (4 + i)) + i * 90;
						const y = 420 + i * 40 + bob(f, 30, 10, i);
						const flap = Math.sin(f / 3 + i) * 10;
						return <path key={i} d={`M ${x - 22} ${y - flap} Q ${x - 10} ${y - 4} ${x} ${y + 4} Q ${x + 10} ${y - 4} ${x + 22} ${y - flap}`} stroke={C.white} strokeWidth={5} fill="none" strokeLinecap="round" />;
					})}
				</svg>

				{/* the book */}
				<div
					style={{
						position: 'absolute',
						left: bookX - BOOK.w / 2,
						top: bookY - 245,
						transform: `scale(${bookScale})`,
						transformOrigin: '50% 50%',
					}}
				>
					<TalkingBook
						width={BOOK.w}
						flip={flip}
						glow={glow}
						eyesOpen={blink(f, 6)}
						lookX={f < 30 ? 0 : 0.1}
						lookY={f < 20 ? 0 : -0.85}
						brows={f < 24 ? 0.4 : 1}
						surprise={f > 22 && f < 50 ? 1 : 0}
						smile={1}
						armL={f < 24 ? 40 : 150 + bob(f, 24, 10)}
						armR={f < 24 ? 40 : 150 + bob(f, 24, 10, 1)}
					/>
				</div>

			</AbsoluteFill>

			{/* the reader in the foreground, looking up in wonder */}
			<div style={{position: 'absolute', left: -10 + (1 - readerIn) * -380, top: 960}}>
				<Reader
					height={340}
					eyesOpen={blink(f, 3)}
					lookX={0.55}
					lookY={-0.85}
					brows={wow ? 1 : 0.5}
					surprise={wow ? 1 : 0}
					smile={1}
					tilt={bob(f, 50, 3) + 6}
					read={0}
				/>
			</div>

		</AbsoluteFill>
	);
};
