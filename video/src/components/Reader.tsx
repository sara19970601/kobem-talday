import React from 'react';
import {C} from '../theme';
import {Brow, Eye, Mouth} from './Face';

export type ReaderProps = {
	height: number;
	eyesOpen?: number;
	lookX?: number;
	lookY?: number;
	brows?: number;
	browTilt?: number;
	smile?: number;
	surprise?: number; // 0..1 "wow"
	/** head tilt in degrees */
	tilt?: number;
	/** 0..1 raises the right hand with a little light bulb ("aha!") */
	aha?: number;
	/** 0 = book held low, 1 = book raised to read */
	read?: number;
	style?: React.CSSProperties;
};

const VB = {x: -230, y: -470, w: 460, h: 480};

/** CHARACTER C — the Reader: a young reader with round glasses and a turquoise sweater. */
export const Reader: React.FC<ReaderProps> = ({
	height,
	eyesOpen = 1,
	lookX = 0,
	lookY = 0,
	brows = 0,
	browTilt = 0,
	smile = 0.6,
	surprise = 0,
	tilt = 0,
	aha = 0,
	read = 0,
	style,
}) => {
	const bookY = -60 - read * 40;
	const handUp = aha;
	return (
		<svg width={(height * VB.w) / VB.h} height={height} viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`} style={{overflow: 'visible', ...style}}>
			{/* torso */}
			<path d="M -170 10 Q -175 -120 -80 -150 L 80 -150 Q 175 -120 170 10 Z" fill={C.turquoise} stroke={C.navy} strokeWidth={6} strokeLinejoin="round" />
			<path d="M -60 -150 Q 0 -100 60 -150" fill={C.white} stroke={C.navy} strokeWidth={5} />
			<path d="M -120 -40 L -120 10 M 120 -40 L 120 10" stroke={C.turquoiseDeep} strokeWidth={5} />
			{/* neck */}
			<rect x={-24} y={-180} width={48} height={40} fill={C.skinShade} />

			{/* head (tilts around the neck) */}
			<g transform={`rotate(${tilt} 0 -170)`}>
				<ellipse cx={-92} cy={-262} rx={16} ry={22} fill={C.skin} stroke={C.navy} strokeWidth={5} />
				<ellipse cx={92} cy={-262} rx={16} ry={22} fill={C.skin} stroke={C.navy} strokeWidth={5} />
				<ellipse cx={0} cy={-265} rx={92} ry={100} fill={C.skin} stroke={C.navy} strokeWidth={6} />
				{/* hair: soft bob with a side fringe + top knot */}
				<circle cx={20} cy={-378} r={30} fill={C.navy} />
				<circle cx={20} cy={-378} r={30} fill="none" stroke={C.coral} strokeWidth={0} />
				<path d="M -8 -352 Q 20 -340 46 -354" stroke={C.coral} strokeWidth={9} fill="none" strokeLinecap="round" />
				<path
					d="M -98 -250 Q -112 -350 -20 -368 Q 80 -380 104 -300 Q 110 -270 100 -236 Q 92 -290 60 -312 Q 10 -282 -60 -300 Q -86 -280 -88 -232 Z"
					fill={C.navy}
				/>
				{/* glasses */}
				<g fill="none" stroke={C.coral} strokeWidth={6}>
					<circle cx={-40} cy={-258} r={31} fill="#FFFFFF" fillOpacity={0.25} />
					<circle cx={40} cy={-258} r={31} fill="#FFFFFF" fillOpacity={0.25} />
					<path d="M -9 -262 Q 0 -270 9 -262" />
					<path d="M -71 -262 L -90 -268 M 71 -262 L 90 -268" />
				</g>
				<Eye cx={-40} cy={-258} rx={13} ry={16} open={eyesOpen} lookX={lookX} lookY={lookY} pupil={8} stroke={3.5} />
				<Eye cx={40} cy={-258} rx={13} ry={16} open={eyesOpen} lookX={lookX} lookY={lookY} pupil={8} stroke={3.5} />
				<Brow cx={-40} cy={-306} w={36} raise={brows} tilt={browTilt} side="L" stroke={7} />
				<Brow cx={40} cy={-306} w={36} raise={brows} tilt={browTilt} side="R" stroke={7} />
				<ellipse cx={-62} cy={-214} rx={14} ry={8} fill={C.coral} opacity={0.4} />
				<ellipse cx={62} cy={-214} rx={14} ry={8} fill={C.coral} opacity={0.4} />
				<path d="M 0 -246 Q -8 -224 4 -220" fill="none" stroke={C.skinShade} strokeWidth={5} strokeLinecap="round" />
				<Mouth cx={0} cy={-200} w={22} shape={0} open={0} smile={smile} o={surprise} stroke={5} />
			</g>

			{/* "aha" hand with light bulb */}
			{handUp > 0.01 && (
				<g transform={`translate(${150} ${-80 - handUp * 230}) scale(${0.6 + 0.4 * handUp})`} opacity={Math.min(1, handUp * 2)}>
					<path d={`M 0 ${handUp * 230 + 40} Q 20 ${handUp * 120} 0 0`} stroke={C.turquoise} strokeWidth={34} fill="none" strokeLinecap="round" />
					<circle cx={0} cy={0} r={24} fill={C.skin} stroke={C.navy} strokeWidth={5} />
					<g transform="translate(0 -80)">
						<circle cx={0} cy={0} r={34} fill={C.yellow} stroke={C.navy} strokeWidth={5} />
						<rect x={-14} y={30} width={28} height={18} rx={4} fill="#CBD5E1" stroke={C.navy} strokeWidth={4} />
						<path d="M -10 4 Q 0 -14 10 4" stroke={C.navy} strokeWidth={4} fill="none" />
						{[0, 1, 2, 3, 4].map((i) => {
							const a = (-150 + i * 30) * (Math.PI / 180);
							return (
								<line key={i} x1={Math.cos(a) * 46} y1={Math.sin(a) * 46} x2={Math.cos(a) * 64} y2={Math.sin(a) * 64} stroke={C.yellowDeep} strokeWidth={6} strokeLinecap="round" />
							);
						})}
					</g>
				</g>
			)}

			{/* small yellow book held in both hands */}
			<g transform={`translate(0 ${bookY})`}>
				<path d="M -110 -40 L 0 -26 L 110 -40 L 110 40 L 0 54 L -110 40 Z" fill={C.yellow} stroke={C.navy} strokeWidth={6} strokeLinejoin="round" />
				<path d="M 0 -26 L 0 54" stroke={C.navy} strokeWidth={5} />
				<path d="M -90 -18 L -20 -10 M -90 2 L -20 10 M 20 -10 L 90 -18 M 20 10 L 90 2" stroke={C.yellowDeep} strokeWidth={5} strokeLinecap="round" />
				<circle cx={-112} cy={10} r={20} fill={C.skin} stroke={C.navy} strokeWidth={5} />
				{handUp < 0.5 && <circle cx={112} cy={10} r={20} fill={C.skin} stroke={C.navy} strokeWidth={5} />}
			</g>
		</svg>
	);
};
