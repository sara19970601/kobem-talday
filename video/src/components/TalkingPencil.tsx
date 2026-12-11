import React from 'react';
import {C} from '../theme';
import {Arm, Brow, Eye, Mouth} from './Face';
import type {Mouth as MouthState} from '../lib/lipsync';

export type PencilProps = {
	height: number;
	mouth?: MouthState;
	eyesOpen?: number;
	lookX?: number;
	lookY?: number;
	brows?: number;
	browTilt?: number;
	smile?: number;
	surprise?: number;
	armL?: number;
	armR?: number;
	/** leg swing for walking / jumping (-1..1) */
	legs?: number;
	/** squash & stretch around the feet */
	sx?: number;
	sy?: number;
	/** lean in degrees around the feet */
	lean?: number;
	style?: React.CSSProperties;
};

// viewBox: feet at y = 0, eraser top at y ≈ -520
const VB = {x: -150, y: -540, w: 300, h: 560};

/** CHARACTER B — the Talking Pencil: a yellow hexagonal pencil, tip down between two little legs. */
export const TalkingPencil: React.FC<PencilProps> = ({
	height,
	mouth = {shape: 0, open: 0, talking: false},
	eyesOpen = 1,
	lookX = 0,
	lookY = 0,
	brows = 0,
	browTilt = 0,
	smile = 0.8,
	surprise = 0,
	armL = 30,
	armR = 30,
	legs = 0,
	sx = 1,
	sy = 1,
	lean = 0,
	style,
}) => {
	const lx = legs * 14;
	return (
		<svg width={(height * VB.w) / VB.h} height={height} viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`} style={{overflow: 'visible', ...style}}>
			<g transform={`rotate(${lean}) scale(${sx} ${sy})`}>
				{/* legs + sneakers */}
				<g stroke={C.navy} strokeLinecap="round" fill="none">
					<path d={`M -26 -78 Q ${-30 + lx} -40 ${-34 + lx * 1.6} -12`} strokeWidth={12} />
					<path d={`M 26 -78 Q ${30 - lx} -40 ${34 - lx * 1.6} -12`} strokeWidth={12} />
				</g>
				<g stroke={C.navy} strokeWidth={5}>
					<path d={`M ${-62 + lx * 1.6} -2 Q ${-62 + lx * 1.6} -24 ${-36 + lx * 1.6} -22 Q ${-14 + lx * 1.6} -22 ${-12 + lx * 1.6} -2 Z`} fill={C.coral} />
					<path d={`M ${62 - lx * 1.6} -2 Q ${62 - lx * 1.6} -24 ${36 - lx * 1.6} -22 Q ${14 - lx * 1.6} -22 ${12 - lx * 1.6} -2 Z`} fill={C.coral} />
					<path d={`M ${-64 + lx * 1.6} -1 L ${-10 + lx * 1.6} -1`} strokeWidth={7} strokeLinecap="round" />
					<path d={`M ${64 - lx * 1.6} -1 L ${10 - lx * 1.6} -1`} strokeWidth={7} strokeLinecap="round" />
				</g>

				{/* sharpened wood cone + graphite tip */}
				<path d="M -62 -150 L 62 -150 L 10 -62 L -10 -62 Z" fill="#F6CFA0" stroke={C.navy} strokeWidth={6} strokeLinejoin="round" />
				<path d="M -62 -150 Q -46 -138 -31 -150 Q -15 -138 0 -150 Q 15 -138 31 -150 Q 46 -138 62 -150" fill="none" stroke={C.navy} strokeWidth={4} />
				<path d="M -12 -66 L 12 -66 L 0 -44 Z" fill={C.navy} stroke={C.navy} strokeWidth={5} strokeLinejoin="round" />

				{/* arms (behind body) */}
				<Arm x={-58} y={-238} angle={armL} len={92} side="L" width={11} hand={16} />
				<Arm x={58} y={-238} angle={armR} len={92} side="R" width={11} hand={16} />

				{/* hexagonal body: three facets */}
				<rect x={-62} y={-430} width={124} height={282} fill={C.yellow} />
				<rect x={-62} y={-430} width={38} height={282} fill={C.yellowDeep} />
				<rect x={24} y={-430} width={38} height={282} fill={C.yellowSoft} />
				<rect x={-62} y={-430} width={124} height={282} fill="none" stroke={C.navy} strokeWidth={6} strokeLinejoin="round" />
				<path d="M -24 -430 L -24 -150 M 24 -430 L 24 -150" stroke={C.navy} strokeWidth={2.5} opacity={0.35} />

				{/* ferrule + eraser */}
				<rect x={-66} y={-472} width={132} height={46} rx={6} fill="#CBD5E1" stroke={C.navy} strokeWidth={6} />
				<path d="M -66 -458 L 66 -458 M -66 -442 L 66 -442" stroke="#8C9AAF" strokeWidth={4} />
				<path d="M -60 -472 L -60 -500 Q -60 -526 -34 -526 L 34 -526 Q 60 -526 60 -500 L 60 -472 Z" fill={C.coral} stroke={C.navy} strokeWidth={6} strokeLinejoin="round" />
				<path d="M -42 -508 Q -40 -516 -30 -517" stroke="#fff" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.7} />

				{/* face */}
				<ellipse cx={-40} cy={-280} rx={14} ry={9} fill={C.coral} opacity={0.45} />
				<ellipse cx={40} cy={-280} rx={14} ry={9} fill={C.coral} opacity={0.45} />
				<Brow cx={-27} cy={-380} w={34} raise={brows} tilt={browTilt} side="L" stroke={7} />
				<Brow cx={27} cy={-380} w={34} raise={brows} tilt={browTilt} side="R" stroke={7} />
				<Eye cx={-27} cy={-334} rx={24} ry={30} open={eyesOpen} lookX={lookX} lookY={lookY} pupil={11} stroke={5} />
				<Eye cx={27} cy={-334} rx={24} ry={30} open={eyesOpen} lookX={lookX} lookY={lookY} pupil={11} stroke={5} />
				<Mouth cx={0} cy={-272} w={22} shape={mouth.shape} open={mouth.open} smile={smile} o={surprise} stroke={5} />
			</g>
		</svg>
	);
};
