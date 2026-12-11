import React from 'react';
import {C} from '../theme';
import {Arm, Brow, Eye, Mouth} from './Face';
import type {Mouth as MouthState} from '../lib/lipsync';

export type BookProps = {
	width: number;
	mouth?: MouthState;
	eyesOpen?: number; // 1 open, 0 closed (blink / sleep)
	sleepy?: boolean;
	lookX?: number;
	lookY?: number;
	brows?: number;
	browTilt?: number;
	smile?: number;
	surprise?: number; // 0..1 round "O"
	armL?: number;
	armR?: number;
	/** 0..1: a page turning right→left (drawn under the face) */
	flip?: number;
	/** 0..1 golden light coming from the pages */
	glow?: number;
	style?: React.CSSProperties;
};

const W = 640;
const H = 560;

// Page geometry (origin = centre of the gutter)
const LEFT_PAGE = 'M 0 -168 Q -125 -212 -268 -190 L -268 168 Q -125 150 0 188 Z';
const RIGHT_PAGE = 'M 0 -168 Q 125 -212 268 -190 L 268 168 Q 125 150 0 188 Z';
const COVER = 'M 0 -150 Q -135 -196 -288 -174 L -288 192 Q -135 174 0 214 Q 135 174 288 192 L 288 -174 Q 135 -196 0 -150 Z';

const TextLines: React.FC<{side: -1 | 1}> = ({side}) => (
	<g opacity={0.5} stroke={C.navySoft} strokeWidth={5} strokeLinecap="round" fill="none">
		{[-150, -132, -114].map((y, i) => (
			<path key={y} d={`M ${side * 32} ${y + 6} Q ${side * 120} ${y - 14} ${side * (i === 2 ? 170 : 236)} ${y - 6}`} />
		))}
		{[112, 130, 148].map((y, i) => (
			<path key={y} d={`M ${side * 32} ${y + 10} Q ${side * 120} ${y - 6} ${side * (i === 0 ? 200 : 236)} ${y - 2}`} />
		))}
	</g>
);

/** CHARACTER A — the Talking Book: an open book with a face across its spread. */
export const TalkingBook: React.FC<BookProps> = ({
	width,
	mouth = {shape: 0, open: 0, talking: false},
	eyesOpen = 1,
	sleepy,
	lookX = 0,
	lookY = 0,
	brows = 0,
	browTilt = 0,
	smile = 0.7,
	surprise = 0,
	armL = 25,
	armR = 25,
	flip = 0,
	glow = 0,
	style,
}) => {
	// page-turn: horizontal scale of the turning leaf goes 1 → -1
	const flipScale = Math.cos(flip * Math.PI);
	const flipping = flip > 0.001 && flip < 0.999;
	return (
		<svg width={width} height={(width * H) / W} viewBox={`${-W / 2} ${-H / 2 - 10} ${W} ${H}`} style={{overflow: 'visible', ...style}}>
			<defs>
				<linearGradient id="bk-pageL" x1="1" x2="0" y1="0" y2="0">
					<stop offset="0" stopColor="#EADFCB" />
					<stop offset="0.18" stopColor={C.paper} />
					<stop offset="1" stopColor="#FFF6E4" />
				</linearGradient>
				<linearGradient id="bk-pageR" x1="0" x2="1" y1="0" y2="0">
					<stop offset="0" stopColor="#EADFCB" />
					<stop offset="0.18" stopColor={C.paper} />
					<stop offset="1" stopColor="#FFF6E4" />
				</linearGradient>
				<radialGradient id="bk-glow" cx="0.5" cy="0.5" r="0.5">
					<stop offset="0" stopColor="#FFF4C2" stopOpacity="1" />
					<stop offset="0.5" stopColor={C.yellow} stopOpacity="0.55" />
					<stop offset="1" stopColor={C.yellow} stopOpacity="0" />
				</radialGradient>
			</defs>

			{/* arms behind the cover */}
			<Arm x={-270} y={40} angle={armL} len={120} side="L" width={14} hand={22} />
			<Arm x={270} y={40} angle={armR} len={120} side="R" width={14} hand={22} />

			{/* cover + page block thickness */}
			<path d={COVER} fill={C.turquoise} stroke={C.navy} strokeWidth={7} strokeLinejoin="round" />
			<path d="M -288 168 L -288 192 Q -135 174 0 214 Q 135 174 288 192 L 288 168" fill="none" stroke={C.turquoiseDeep} strokeWidth={6} />
			<path d="M -276 176 Q -125 158 0 198 Q 125 158 276 176" fill="none" stroke="#E3D5BC" strokeWidth={8} />
			<path d="M -272 170 Q -125 152 0 192 Q 125 152 272 170" fill="none" stroke="#F1E6D2" strokeWidth={6} />

			{/* bookmark ribbon */}
			<path d="M -14 186 L -14 262 L 0 248 L 14 262 L 14 186 Z" fill={C.coral} stroke={C.navy} strokeWidth={5} strokeLinejoin="round" />

			{/* pages */}
			<path d={LEFT_PAGE} fill="url(#bk-pageL)" stroke={C.navy} strokeWidth={6} strokeLinejoin="round" />
			<path d={RIGHT_PAGE} fill="url(#bk-pageR)" stroke={C.navy} strokeWidth={6} strokeLinejoin="round" />
			<TextLines side={-1} />
			<TextLines side={1} />
			<path d="M 0 -166 L 0 186" stroke="#D8C8AC" strokeWidth={5} />

			{/* turning leaf */}
			{flipping && (
				<g transform={`scale(${flipScale} 1)`}>
					<path d={RIGHT_PAGE} fill={flipScale > 0 ? '#FFF3DC' : '#F4E7CF'} stroke={C.navy} strokeWidth={5} strokeLinejoin="round" />
					<path d={RIGHT_PAGE} fill={C.navy} opacity={0.12 * (1 - Math.abs(flipScale))} />
				</g>
			)}

			{glow > 0 && <ellipse cx={0} cy={-60} rx={330 * (0.6 + glow * 0.6)} ry={260 * (0.6 + glow * 0.6)} fill="url(#bk-glow)" opacity={glow} />}

			{/* face */}
			<ellipse cx={-188} cy={34} rx={30} ry={18} fill={C.coral} opacity={0.35} />
			<ellipse cx={188} cy={34} rx={30} ry={18} fill={C.coral} opacity={0.35} />
			<Brow cx={-128} cy={-118} w={84} raise={brows} tilt={browTilt} side="L" stroke={10} />
			<Brow cx={128} cy={-118} w={84} raise={brows} tilt={browTilt} side="R" stroke={10} />
			<Eye cx={-128} cy={-36} rx={50} ry={58} open={eyesOpen} lookX={lookX} lookY={lookY} pupil={24} sleepy={sleepy} stroke={7} />
			<Eye cx={128} cy={-36} rx={50} ry={58} open={eyesOpen} lookX={lookX} lookY={lookY} pupil={24} sleepy={sleepy} stroke={7} />
			<Mouth cx={0} cy={66} w={46} shape={mouth.shape} open={mouth.open} smile={smile} o={surprise} stroke={8} />
		</svg>
	);
};
