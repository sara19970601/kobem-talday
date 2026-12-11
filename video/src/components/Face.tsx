import React from 'react';
import {C} from '../theme';

/** Shared face parts so every character animates eyes, brows and mouth the same way. */

export const Eye: React.FC<{
	cx: number;
	cy: number;
	rx: number;
	ry: number;
	open: number; // 0..1
	lookX: number; // -1..1
	lookY: number;
	pupil: number; // radius
	stroke?: number;
	sleepy?: boolean;
}> = ({cx, cy, rx, ry, open, lookX, lookY, pupil, stroke = 6, sleepy}) => {
	if (sleepy || open < 0.12) {
		// closed eye: a soft downward arc
		return (
			<path
				d={`M ${cx - rx * 0.8} ${cy} Q ${cx} ${cy + ry * 0.45} ${cx + rx * 0.8} ${cy}`}
				fill="none"
				stroke={C.navy}
				strokeWidth={stroke}
				strokeLinecap="round"
			/>
		);
	}
	const px = cx + lookX * (rx - pupil - 4);
	const py = cy + lookY * (ry - pupil - 6);
	const clipId = `eye-${Math.round(cx * 10)}-${Math.round(cy * 10)}-${Math.round(rx)}`;
	return (
		<g transform={`translate(${cx} ${cy}) scale(1 ${open}) translate(${-cx} ${-cy})`}>
			<defs>
				<clipPath id={clipId}>
					<ellipse cx={cx} cy={cy} rx={rx} ry={ry} />
				</clipPath>
			</defs>
			<ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#FFFFFF" stroke={C.navy} strokeWidth={stroke} />
			<g clipPath={`url(#${clipId})`}>
				<circle cx={px} cy={py} r={pupil} fill={C.navy} />
				<circle cx={px - pupil * 0.35} cy={py - pupil * 0.4} r={pupil * 0.34} fill="#fff" />
				<circle cx={px + pupil * 0.35} cy={py + pupil * 0.35} r={pupil * 0.14} fill="#fff" opacity={0.8} />
			</g>
		</g>
	);
};

export const Brow: React.FC<{
	cx: number;
	cy: number;
	w: number;
	raise: number; // -1..1
	tilt: number; // degrees, positive = inner end up
	side: 'L' | 'R';
	stroke?: number;
}> = ({cx, cy, w, raise, tilt, side, stroke = 8}) => {
	const y = cy - raise * w * 0.2;
	const rot = side === 'L' ? tilt : -tilt;
	return (
		<path
			transform={`rotate(${rot} ${cx} ${y})`}
			d={`M ${cx - w / 2} ${y + 4} Q ${cx} ${y - w * 0.18} ${cx + w / 2} ${y + 4}`}
			fill="none"
			stroke={C.navy}
			strokeWidth={stroke}
			strokeLinecap="round"
		/>
	);
};

/**
 * Mouth with three visemes: 0 closed (smile line), 1 partially open, 2 fully open.
 * `o` (0..1) blends towards a round "O" of surprise; `smile` curves the closed line.
 */
export const Mouth: React.FC<{
	cx: number;
	cy: number;
	w: number; // half width
	shape: 0 | 1 | 2;
	open: number;
	smile?: number;
	o?: number;
	stroke?: number;
}> = ({cx, cy, w, shape, open, smile = 0.6, o = 0, stroke = 6}) => {
	if (o > 0.5) {
		const ry = w * (0.45 + 0.2 * o);
		return (
			<g>
				<ellipse cx={cx} cy={cy + ry * 0.3} rx={w * 0.38} ry={ry} fill={C.navyDeep} stroke={C.navy} strokeWidth={stroke * 0.7} />
				<ellipse cx={cx} cy={cy + ry * 0.85} rx={w * 0.22} ry={ry * 0.35} fill={C.coral} />
			</g>
		);
	}
	if (shape === 0) {
		const curve = w * (0.15 + 0.5 * smile);
		return (
			<g>
				<path
					d={`M ${cx - w} ${cy} Q ${cx} ${cy + curve} ${cx + w} ${cy}`}
					fill="none"
					stroke={C.navy}
					strokeWidth={stroke}
					strokeLinecap="round"
				/>
				<path d={`M ${cx - w - 4} ${cy - 5} Q ${cx - w} ${cy + 2} ${cx - w + 2} ${cy + 6}`} fill="none" stroke={C.navy} strokeWidth={stroke * 0.6} strokeLinecap="round" />
				<path d={`M ${cx + w + 4} ${cy - 5} Q ${cx + w} ${cy + 2} ${cx + w - 2} ${cy + 6}`} fill="none" stroke={C.navy} strokeWidth={stroke * 0.6} strokeLinecap="round" />
			</g>
		);
	}
	const k = shape === 1 ? 0.55 + 0.2 * open : 1 + 0.15 * open;
	const ww = shape === 1 ? w * 0.82 : w * 0.95;
	const depth = w * 0.9 * k;
	const top = `M ${cx - ww} ${cy - 2} Q ${cx} ${cy + w * 0.12} ${cx + ww} ${cy - 2}`;
	const d = `${top} Q ${cx + ww * 0.8} ${cy + depth} ${cx} ${cy + depth} Q ${cx - ww * 0.8} ${cy + depth} ${cx - ww} ${cy - 2} Z`;
	const clip = `m-${Math.round(cx)}-${Math.round(cy)}-${Math.round(w)}`;
	return (
		<g>
			<defs>
				<clipPath id={clip}>
					<path d={d} />
				</clipPath>
			</defs>
			<path d={d} fill={C.navyDeep} />
			<g clipPath={`url(#${clip})`}>
				{shape === 2 && <rect x={cx - ww} y={cy - 4} width={ww * 2} height={w * 0.2} rx={4} fill="#fff" />}
				<ellipse cx={cx} cy={cy + depth * 0.95} rx={ww * 0.55} ry={depth * 0.38} fill={C.coral} />
			</g>
			<path d={d} fill="none" stroke={C.navy} strokeWidth={stroke * 0.8} strokeLinejoin="round" />
		</g>
	);
};

/** Cartoon arm: shoulder → elbow → mitten hand. angle 0 = hanging down, 90 = horizontal outwards. */
export const Arm: React.FC<{
	x: number;
	y: number;
	angle: number;
	bend?: number;
	len: number;
	side: 'L' | 'R';
	width?: number;
	hand?: number;
	color?: string;
	handColor?: string;
}> = ({x, y, angle, bend = 25, len, side, width = 12, hand = 18, color = C.navy, handColor = '#fff'}) => {
	const s = side === 'L' ? -1 : 1;
	const a = (angle * Math.PI) / 180;
	const hx = x + s * Math.sin(a) * len;
	const hy = y + Math.cos(a) * len;
	// elbow pushed perpendicular to the arm for a soft curve
	const mx = (x + hx) / 2 + s * Math.cos(a) * bend;
	const my = (y + hy) / 2 - Math.sin(a) * bend * 0.6;
	return (
		<g>
			<path d={`M ${x} ${y} Q ${mx} ${my} ${hx} ${hy}`} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" />
			<circle cx={hx} cy={hy} r={hand} fill={handColor} stroke={C.navy} strokeWidth={width * 0.45} />
			<path
				d={`M ${hx - s * hand * 0.2} ${hy - hand * 0.95} q ${s * hand * 0.5} ${-hand * 0.25} ${s * hand * 0.75} ${hand * 0.25}`}
				fill="none"
				stroke={C.navy}
				strokeWidth={width * 0.35}
				strokeLinecap="round"
			/>
		</g>
	);
};
