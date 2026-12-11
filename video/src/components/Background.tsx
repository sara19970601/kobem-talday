import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, HEIGHT, WIDTH} from '../theme';
import {bob} from '../lib/anim';

/** Smooth closed blob through `n` wobbling points (Catmull-Rom → cubic Bézier). */
export const blobPath = (cx: number, cy: number, r: number, t: number, seed = 0, n = 7, wobble = 0.16) => {
	const pts: [number, number][] = [];
	for (let i = 0; i < n; i++) {
		const a = (i / n) * Math.PI * 2;
		const k = 1 + wobble * Math.sin(t * 0.9 + i * 1.7 + seed) + wobble * 0.6 * Math.sin(t * 0.5 + i * 2.9 + seed * 2);
		pts.push([cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k]);
	}
	let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
	for (let i = 0; i < n; i++) {
		const p0 = pts[(i - 1 + n) % n];
		const p1 = pts[i];
		const p2 = pts[(i + 1) % n];
		const p3 = pts[(i + 2) % n];
		const c1x = p1[0] + (p2[0] - p0[0]) / 6;
		const c1y = p1[1] + (p2[1] - p0[1]) / 6;
		const c2x = p2[0] - (p3[0] - p1[0]) / 6;
		const c2y = p2[1] - (p3[1] - p1[1]) / 6;
		d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
	}
	return d + ' Z';
};

type Deco = {kind: 'circle' | 'ring' | 'tri' | 'squiggle' | 'plus' | 'dots'; x: number; y: number; s: number; color: string; depth: number};

const DECOS: Deco[] = [
	{kind: 'ring', x: 140, y: 260, s: 60, color: C.coral, depth: 0.6},
	{kind: 'squiggle', x: 860, y: 330, s: 90, color: C.navy, depth: 0.9},
	{kind: 'tri', x: 940, y: 820, s: 50, color: C.turquoise, depth: 0.5},
	{kind: 'plus', x: 110, y: 980, s: 34, color: C.navy, depth: 0.8},
	{kind: 'circle', x: 980, y: 1180, s: 22, color: C.coral, depth: 1.1},
	{kind: 'dots', x: 70, y: 600, s: 18, color: C.navy, depth: 0.4},
	{kind: 'ring', x: 900, y: 1520, s: 40, color: C.yellowDeep, depth: 0.7},
	{kind: 'tri', x: 160, y: 1450, s: 40, color: C.coral, depth: 0.9},
	{kind: 'circle', x: 560, y: 150, s: 14, color: C.turquoise, depth: 1.2},
	{kind: 'plus', x: 990, y: 600, s: 26, color: C.coral, depth: 1},
];

const DecoShape: React.FC<{d: Deco; frame: number; i: number}> = ({d, frame, i}) => {
	const x = d.x + bob(frame, 140 + i * 13, 18 * d.depth, i);
	const y = d.y + bob(frame, 110 + i * 9, 24 * d.depth, i * 2);
	const rot = frame * (i % 2 ? 0.6 : -0.5) * d.depth;
	const sw = Math.max(5, d.s * 0.16);
	let el: React.ReactNode;
	switch (d.kind) {
		case 'circle':
			el = <circle r={d.s} fill={d.color} />;
			break;
		case 'ring':
			el = <circle r={d.s} fill="none" stroke={d.color} strokeWidth={sw} />;
			break;
		case 'tri':
			el = <path d={`M 0 ${-d.s} L ${d.s * 0.87} ${d.s * 0.5} L ${-d.s * 0.87} ${d.s * 0.5} Z`} fill="none" stroke={d.color} strokeWidth={sw} strokeLinejoin="round" />;
			break;
		case 'plus':
			el = <path d={`M ${-d.s} 0 L ${d.s} 0 M 0 ${-d.s} L 0 ${d.s}`} stroke={d.color} strokeWidth={sw * 1.3} strokeLinecap="round" />;
			break;
		case 'squiggle':
			el = (
				<path
					d={`M ${-d.s} 0 q ${d.s / 4} ${-d.s / 3} ${d.s / 2} 0 t ${d.s / 2} 0 t ${d.s / 2} 0 t ${d.s / 2} 0`}
					fill="none"
					stroke={d.color}
					strokeWidth={sw * 0.8}
					strokeLinecap="round"
				/>
			);
			break;
		case 'dots':
			el = (
				<g fill={d.color}>
					{[0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => <circle key={`${r}${c}`} cx={c * d.s * 2} cy={r * d.s * 2} r={d.s * 0.28} />))}
				</g>
			);
			break;
	}
	return (
		<g transform={`translate(${x} ${y}) rotate(${d.kind === 'dots' ? 0 : rot})`} opacity={0.9}>
			{el}
		</g>
	);
};

export const Background: React.FC<{
	bg: string;
	blobs?: [string, string] | [string, string, string];
	decos?: boolean;
	decoOpacity?: number;
	/** subtle diagonal stripe texture */
	stripes?: string;
	children?: React.ReactNode;
}> = ({bg, blobs, decos = true, decoOpacity = 0.55, stripes, children}) => {
	const frame = useCurrentFrame();
	const t = frame / 30;
	return (
		<AbsoluteFill style={{backgroundColor: bg}}>
			<svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={{position: 'absolute'}}>
				{stripes && (
					<g opacity={0.35}>
						{Array.from({length: 24}).map((_, i) => (
							<rect key={i} x={-1200 + i * 140 + ((frame * 1.2) % 140)} y={-200} width={36} height={2600} fill={stripes} transform="rotate(25 540 960)" />
						))}
					</g>
				)}
				{blobs && (
					<>
						<path d={blobPath(120, 360, 330, t, 1)} fill={blobs[0]} />
						<path d={blobPath(990, 1560, 400, t, 3)} fill={blobs[1]} />
						{blobs[2] && <path d={blobPath(1010, 420, 170, t * 1.3, 5)} fill={blobs[2]} />}
					</>
				)}
				{decos && (
					<g opacity={decoOpacity}>
						{DECOS.map((d, i) => (
							<DecoShape key={i} d={d} frame={frame} i={i} />
						))}
					</g>
				)}
			</svg>
			{children}
		</AbsoluteFill>
	);
};
