import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {AnimatedText, TextMode} from '../components/AnimatedText';
import {Reader} from '../components/Reader';
import {Background} from '../components/Background';
import {C, FONT_DISPLAY} from '../theme';
import {blink, bob, clamp, ease, easeOut, pop} from '../lib/anim';

const LEN = 52;
const STARTS = [0, 52, 104, 156];
const TEXT_AT = 10;
export const S4_POPS = STARTS.flatMap((s) => [s + 4, s + TEXT_AT + 2]);

type Panel = {
	n: string;
	lines: [string, string];
	bg: string;
	ink: string;
	accent: string;
	modes: [TextMode, TextMode];
	size: number;
	Icon: React.FC<{p: number}>;
};

/* ---------------- icons (p = local frame of the panel) ---------------- */

const TargetIcon: React.FC<{p: number}> = ({p}) => {
	const s = pop(p, 0, {damping: 10});
	const fly = interpolate(p, [6, 14], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
	const hit = p >= 14 ? Math.exp(-(p - 14) / 5) * Math.sin((p - 14) * 1.6) * 6 : 0;
	return (
		<svg width={380} height={380} viewBox="-190 -190 380 380" style={{overflow: 'visible'}}>
			<g transform={`scale(${s}) rotate(${hit})`}>
				<circle r={150} fill={C.coral} stroke={C.navy} strokeWidth={10} />
				<circle r={108} fill={C.white} stroke={C.navy} strokeWidth={8} />
				<circle r={66} fill={C.coral} stroke={C.navy} strokeWidth={8} />
				<circle r={26} fill={C.navy} />
			</g>
			<g transform={`translate(${(1 - fly) * -320} ${(1 - fly) * -200}) rotate(32)`}>
				<path d="M -150 0 L -8 0" stroke={C.navy} strokeWidth={12} strokeLinecap="round" />
				<path d="M 0 0 L -30 -16 L -30 16 Z" fill={C.navy} />
				<path d="M -150 0 L -175 -22 L -135 0 L -175 22 Z" fill={C.turquoise} stroke={C.navy} strokeWidth={5} strokeLinejoin="round" />
			</g>
		</svg>
	);
};

const ConflictIcon: React.FC<{p: number}> = ({p}) => {
	const close = interpolate(p, [0, 10], [1, 0], {...clamp, easing: Easing.in(Easing.cubic)});
	const shake = p > 10 && p < 26 ? Math.sin(p * 3.2) * 7 * Math.exp(-(p - 10) / 8) : 0;
	const zig = 'M 0 -150 L -26 -80 L 22 -30 L -24 30 L 20 80 L 0 150';
	const burst = easeOut(p, 10, 12);
	return (
		<svg width={400} height={380} viewBox="-200 -190 400 380" style={{overflow: 'visible'}}>
			<g transform={`translate(${shake} 0)`}>
				<g transform={`translate(${-close * 260} 0)`}>
					<path d={`${zig} L 0 150 A 150 150 0 0 1 0 -150 Z`} fill={C.turquoise} stroke={C.navy} strokeWidth={10} strokeLinejoin="round" />
					<circle cx={-70} cy={-20} r={16} fill={C.navy} />
					<path d="M -100 -60 L -50 -48" stroke={C.navy} strokeWidth={9} strokeLinecap="round" />
				</g>
				<g transform={`translate(${close * 260} 0)`}>
					<path d={`${zig} L 0 150 A 150 150 0 0 0 0 -150 Z`} fill={C.yellow} stroke={C.navy} strokeWidth={10} strokeLinejoin="round" />
					<circle cx={70} cy={-20} r={16} fill={C.navy} />
					<path d="M 100 -60 L 50 -48" stroke={C.navy} strokeWidth={9} strokeLinecap="round" />
				</g>
			</g>
			{burst > 0 &&
				[-60, -30, 0, 30, 60, 120, 150, 180, 210, 240].map((a, i) => {
					const r1 = 175 + burst * 10;
					const r2 = r1 + 30 * Math.sin(burst * Math.PI);
					const rad = ((a - 90) * Math.PI) / 180;
					return (
						<line key={i} x1={Math.cos(rad) * r1} y1={Math.sin(rad) * r1} x2={Math.cos(rad) * r2} y2={Math.sin(rad) * r2} stroke={C.white} strokeWidth={10} strokeLinecap="round" />
					);
				})}
		</svg>
	);
};

const EvidenceIcon: React.FC<{p: number}> = ({p}) => {
	const s = pop(p, 0, {damping: 12});
	const hl = easeOut(p, 10, 14);
	const q = pop(p, 6, {damping: 8});
	return (
		<svg width={400} height={380} viewBox="-200 -190 400 380" style={{overflow: 'visible'}}>
			<g transform={`scale(${s}) rotate(${-4 + bob(p, 40, 2)})`}>
				<rect x={-120} y={-160} width={240} height={310} rx={18} fill={C.white} stroke={C.navy} strokeWidth={10} />
				{[-110, -70, -30, 10, 50, 90].map((y, i) => (
					<rect key={y} x={-88} y={y} width={i === 5 ? 110 : 176} height={14} rx={7} fill={C.navySoft} opacity={0.35} />
				))}
				<rect x={-96} y={-38} width={192 * hl} height={30} rx={8} fill={C.yellow} opacity={0.9} />
				<rect x={-88} y={-30} width={176} height={14} rx={7} fill={C.navy} />
			</g>
			<g transform={`translate(130 -130) scale(${q}) rotate(10)`}>
				<circle r={58} fill={C.coral} stroke={C.navy} strokeWidth={8} />
				<text x={0} y={20} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={58} fill={C.white}>
					«»
				</text>
			</g>
		</svg>
	);
};

const GrowthIcon: React.FC<{p: number}> = ({p}) => {
	const bars = [0.35, 0.55, 0.75, 1];
	const arrow = easeOut(p, 12, 16);
	return (
		<svg width={400} height={380} viewBox="-200 -190 400 380" style={{overflow: 'visible'}}>
			<path d="M -170 160 L 175 160" stroke={C.white} strokeWidth={10} strokeLinecap="round" opacity={0.6} />
			{bars.map((h, i) => {
				const g = pop(p, i * 3, {damping: 11});
				const H = 260 * h * g;
				return <rect key={i} x={-150 + i * 82} y={150 - H} width={62} height={H} rx={12} fill={[C.turquoise, C.coral, C.yellow, C.white][i]} stroke={C.navyDeep} strokeWidth={6} />;
			})}
			<path
				d="M -150 90 Q -60 60 -20 0 Q 30 -70 140 -140"
				fill="none"
				stroke={C.yellow}
				strokeWidth={14}
				strokeLinecap="round"
				strokeDasharray={420}
				strokeDashoffset={420 * (1 - arrow)}
			/>
			{arrow > 0.95 && <path d="M 140 -140 L 96 -132 L 132 -100 Z" fill={C.yellow} stroke={C.yellow} strokeWidth={8} strokeLinejoin="round" />}
		</svg>
	);
};

const PANELS: Panel[] = [
	{n: '01', lines: ['МІНЕЗ БЕН', 'МОТИВ'], bg: C.yellow, ink: C.navy, accent: C.coral, modes: ['drop', 'drop'], size: 100, Icon: TargetIcon},
	{n: '02', lines: ['ІШКІ', 'ҚАЙШЫЛЫҚ'], bg: C.coral, ink: C.white, accent: C.yellow, modes: ['slideL', 'slideR'], size: 100, Icon: ConflictIcon},
	{n: '03', lines: ['МӘТІНДІК', 'ДӘЛЕЛ'], bg: C.turquoise, ink: C.navy, accent: C.yellow, modes: ['typewriter', 'typewriter'], size: 100, Icon: EvidenceIcon},
	{n: '04', lines: ['ДАМУ', 'ДИНАМИКАСЫ'], bg: C.navy, ink: C.yellow, accent: C.turquoise, modes: ['rise', 'stretch'], size: 92, Icon: GrowthIcon},
];

const PanelView: React.FC<{panel: Panel; p: number; index: number}> = ({panel, p, index}) => {
	const {Icon} = panel;
	const badge = pop(p, 2, {damping: 14});
	// slide-in geometric bars behind the words
	const bar1 = easeOut(p, TEXT_AT - 4, 14);
	const bar2 = easeOut(p, TEXT_AT, 14);
	// collision shake for the "inner conflict" words
	const shake = index === 1 && p > TEXT_AT + 8 && p < TEXT_AT + 22 ? Math.sin(p * 3) * 8 * Math.exp(-(p - TEXT_AT - 8) / 6) : 0;
	const hl = index === 2 ? easeOut(p, TEXT_AT + 14, 10) : 0;
	const shadow = panel.ink === C.white ? `6px 7px 0 ${C.navy}` : undefined;
	return (
		<Background bg={panel.bg} decos decoOpacity={0.25}>
			{/* counter badge */}
			<div
				style={{
					position: 'absolute',
					top: 250,
					left: 0,
					right: 0,
					display: 'flex',
					justifyContent: 'center',
					transform: `translateY(${(1 - badge) * -80}px)`,
					opacity: badge,
				}}
			>
				<div
					style={{
						fontFamily: FONT_DISPLAY,
						fontWeight: 800,
						fontSize: 34,
						letterSpacing: 4,
						color: panel.bg,
						background: panel.ink === C.white ? C.navy : panel.ink,
						padding: '10px 30px 12px',
						borderRadius: 999,
					}}
				>
					{panel.n} <span style={{opacity: 0.6}}>/ 04</span>
				</div>
			</div>

			{/* icon */}
			<div style={{position: 'absolute', top: 400, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `translateY(${bob(p, 40, 8)}px)`}}>
				<Icon p={p} />
			</div>

			{/* sliding geometric shapes behind the words */}
			<div
				style={{
					position: 'absolute',
					top: 845,
					left: -40,
					width: 1160 * bar1,
					height: 22,
					background: panel.accent,
					transform: 'rotate(-3deg)',
					borderRadius: 11,
				}}
			/>
			<div
				style={{
					position: 'absolute',
					top: 1145,
					right: -40,
					width: 1160 * bar2,
					height: 22,
					background: panel.ink === C.white ? C.navy : panel.ink,
					opacity: 0.85,
					transform: 'rotate(-3deg)',
					borderRadius: 11,
				}}
			/>

			{/* the words */}
			<div
				style={{
					position: 'absolute',
					top: 890,
					left: 60,
					right: 60,
					height: 240,
					display: 'flex',
					flexDirection: 'column',
					alignItems: 'center',
					justifyContent: 'center',
					transform: `translateX(${shake}px)`,
				}}
			>
				<AnimatedText text={panel.lines[0]} mode={panel.modes[0]} delay={TEXT_AT} stagger={index === 2 ? 1.5 : 1.6} size={panel.size} color={panel.ink} weight={900} shadow={shadow} lineHeight={1.12} />
				<div style={{position: 'relative'}}>
					{index === 2 && (
						<div
							style={{
								position: 'absolute',
								left: -30,
								top: '8%',
								height: '88%',
								width: `calc(${hl * 100}% + 60px)`,
								background: C.yellow,
								borderRadius: 18,
								transform: 'rotate(-1.5deg)',
								boxShadow: `8px 9px 0 ${C.navy}`,
							}}
						/>
					)}
					<AnimatedText
						text={panel.lines[1]}
						mode={panel.modes[1]}
						delay={TEXT_AT + (index === 1 ? 0 : 6)}
						stagger={index === 2 ? 1.5 : 1.6}
						size={panel.size}
						color={panel.ink}
						weight={900}
						shadow={shadow}
						lineHeight={1.12}
						style={{position: 'relative'}}
					/>
				</div>
			</div>
		</Background>
	);
};

export const Scene4: React.FC = () => {
	const f = useCurrentFrame();
	const current = STARTS.filter((s) => f >= s).length - 1;
	const readerIn = pop(f, 8, {damping: 14});
	const nod = Math.abs(Math.sin(f / 8)) * 4;
	const aha = ease(f, STARTS[3] + 16, 12);
	return (
		<AbsoluteFill style={{backgroundColor: C.navy}}>
			{PANELS.map((panel, i) => {
				const start = STARTS[i];
				if (f < start || (i < 3 && f > STARTS[i + 1] + 16)) return null;
				const r = i === 0 ? 2400 : interpolate(f - start, [0, 14], [0, 2300], {...clamp, easing: Easing.bezier(0.5, 0, 0.3, 1)});
				return (
					<AbsoluteFill key={i} style={{clipPath: `circle(${r}px at 540px 590px)`}}>
						<PanelView panel={panel} p={f - start} index={i} />
					</AbsoluteFill>
				);
			})}

			{/* progress dots */}
			<div style={{position: 'absolute', top: 1222, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 22}}>
				{PANELS.map((pnl, i) => (
					<div
						key={i}
						style={{
							width: i === current ? 64 : 22,
							height: 22,
							borderRadius: 11,
							background: i <= current ? (PANELS[current].ink === C.white ? C.navy : PANELS[current].ink) : 'rgba(22,36,74,0.25)',
							border: PANELS[current].bg === C.navy && i > current ? `3px solid ${C.white}` : 'none',
						}}
					/>
				))}
			</div>

			{/* the reader nods along, and gets the "aha!" on the last concept */}
			<div style={{position: 'absolute', right: 40, top: 1290 + (1 - readerIn) * 400}}>
				<Reader
					height={230}
					eyesOpen={blink(f, 8)}
					lookX={-0.5}
					lookY={-0.6}
					tilt={-4 + nod}
					brows={aha > 0.5 ? 1 : 0.3}
					smile={1}
					aha={aha}
					read={0}
				/>
			</div>
		</AbsoluteFill>
	);
};
