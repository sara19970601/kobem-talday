import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {clamp} from '../lib/anim';

/**
 * Geometric stripe wipe. A tilted band (leading + trailing coloured stripes around a solid
 * block) sweeps across the frame; the solid block fully covers the screen exactly at `at`,
 * which is where the scene cut happens.
 */
export const StripeWipe: React.FC<{at: number; colors: [string, string, string]; dir?: 1 | -1; dur?: number}> = ({
	at,
	colors,
	dir = 1,
	dur = 24,
}) => {
	const frame = useCurrentFrame();
	if (frame < at - dur / 2 || frame > at + dur / 2) return null;
	const p = interpolate(frame, [at - dur / 2, at + dur / 2], [0, 1], {...clamp, easing: Easing.bezier(0.55, 0, 0.45, 1)});
	const x = interpolate(p, [0, 1], [2300, -2300]) * dir;
	const [a, b, solid] = colors;
	const stripe = (c: string, w: number) => <div style={{width: w, height: '100%', background: c, flexShrink: 0}} />;
	return (
		<AbsoluteFill style={{overflow: 'hidden', pointerEvents: 'none'}}>
			<div
				style={{
					position: 'absolute',
					left: 540 - 1250,
					top: 960 - 1700,
					width: 2500,
					height: 3400,
					display: 'flex',
					flexDirection: dir === 1 ? 'row' : 'row-reverse',
					justifyContent: 'center',
					transform: `rotate(-14deg) translateX(${x}px)`,
				}}
			>
				{stripe(a, 120)}
				{stripe(b, 120)}
				{stripe(solid, 1900)}
				{stripe(b, 120)}
				{stripe(a, 120)}
			</div>
		</AbsoluteFill>
	);
};
