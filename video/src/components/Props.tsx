import React from 'react';
import {C, FONT_DISPLAY} from '../theme';

/** Small reusable vector props and icons used across scenes. */

export const QuestionMark: React.FC<{size: number; color: string; rotate?: number; scale?: number; style?: React.CSSProperties}> = ({
	size,
	color,
	rotate = 0,
	scale = 1,
	style,
}) => (
	<div
		style={{
			position: 'absolute',
			fontFamily: FONT_DISPLAY,
			fontWeight: 900,
			fontSize: size,
			lineHeight: 1,
			color,
			WebkitTextStroke: `${Math.max(4, size * 0.05)}px ${C.navy}`,
			paintOrder: 'stroke fill',
			textShadow: `${size * 0.05}px ${size * 0.06}px 0 ${C.navy}`,
			transform: `translate(-50%, -50%) rotate(${rotate}deg) scale(${scale})`,
			...style,
		}}
	>
		?
	</div>
);

export const Heart: React.FC<{size: number; color?: string; stroke?: string}> = ({size, color = C.coral, stroke = C.navy}) => (
	<svg width={size} height={size} viewBox="-60 -55 120 110" style={{overflow: 'visible'}}>
		<path
			d="M 0 45 C -60 5 -55 -45 -25 -45 C -10 -45 0 -35 0 -22 C 0 -35 10 -45 25 -45 C 55 -45 60 5 0 45 Z"
			fill={color}
			stroke={stroke}
			strokeWidth={7}
			strokeLinejoin="round"
		/>
		<path d="M -30 -28 Q -38 -14 -30 -2" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.7} />
	</svg>
);

export const Sparkle: React.FC<{size: number; color?: string}> = ({size, color = C.yellow}) => (
	<svg width={size} height={size} viewBox="-50 -50 100 100" style={{overflow: 'visible'}}>
		<path d="M 0 -50 Q 6 -6 50 0 Q 6 6 0 50 Q -6 6 -50 0 Q -6 -6 0 -50 Z" fill={color} />
	</svg>
);

export const Magnifier: React.FC<{size: number; children?: React.ReactNode; clipId?: string}> = ({size, children, clipId = 'mag'}) => (
	<svg width={size} height={size * 1.5} viewBox="-100 -100 200 300" style={{overflow: 'visible'}}>
		<defs>
			<clipPath id={clipId}>
				<circle cx={0} cy={0} r={84} />
			</clipPath>
		</defs>
		<path d="M 52 66 L 104 176" stroke={C.navy} strokeWidth={34} strokeLinecap="round" />
		<path d="M 52 66 L 104 176" stroke={C.coral} strokeWidth={20} strokeLinecap="round" />
		<circle cx={0} cy={0} r={84} fill="rgba(255,255,255,0.18)" />
		<g clipPath={`url(#${clipId})`}>{children}</g>
		<circle cx={0} cy={0} r={84} fill="none" stroke={C.navy} strokeWidth={18} />
		<circle cx={0} cy={0} r={84} fill="none" stroke={C.yellow} strokeWidth={8} />
		<path d="M -52 -30 Q -44 -54 -20 -62" stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.8} />
	</svg>
);

export const ThoughtBubble: React.FC<{w: number; children?: React.ReactNode; tail?: 'left' | 'right'}> = ({w, children, tail = 'left'}) => {
	const s = tail === 'left' ? -1 : 1;
	return (
		<div style={{position: 'relative', width: w, height: w * 0.62}}>
			<svg width={w} height={w * 0.9} viewBox="0 0 200 180" style={{position: 'absolute', overflow: 'visible'}}>
				<path
					d="M 40 100 Q 10 100 14 72 Q 10 40 44 38 Q 52 10 90 16 Q 120 0 146 22 Q 186 20 186 56 Q 200 86 170 102 Q 160 126 128 118 Q 100 134 74 118 Q 46 126 40 100 Z"
					fill={C.white}
					stroke={C.navy}
					strokeWidth={6}
					strokeLinejoin="round"
				/>
				<circle cx={100 + s * 70} cy={140} r={12} fill={C.white} stroke={C.navy} strokeWidth={5} />
				<circle cx={100 + s * 86} cy={166} r={7} fill={C.white} stroke={C.navy} strokeWidth={4} />
			</svg>
			<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingBottom: w * 0.04}}>
				{children}
			</div>
		</div>
	);
};

/** Paper strip with a word on it (floating text fragment). */
export const Fragment: React.FC<{text: string; color?: string; size?: number}> = ({text, color = C.white, size = 40}) => (
	<div
		style={{
			fontFamily: 'Montserrat, sans-serif',
			fontStyle: 'italic',
			fontWeight: 700,
			fontSize: size,
			color: C.navy,
			background: color,
			padding: `${size * 0.22}px ${size * 0.55}px ${size * 0.28}px`,
			borderRadius: size * 0.25,
			border: `4px solid ${C.navy}`,
			boxShadow: `6px 7px 0 ${C.navyDeep}`,
			whiteSpace: 'nowrap',
		}}
	>
		{text}
	</div>
);
