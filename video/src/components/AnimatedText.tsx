import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {clamp, pop} from '../lib/anim';
import {C, FONT_DISPLAY} from '../theme';

export type TextMode = 'pop' | 'drop' | 'rise' | 'typewriter' | 'slideL' | 'slideR' | 'stretch';

/**
 * Kinetic typography. Letters animate individually; words never break in the middle
 * (each word is a no-wrap inline block), so wrapping stays readable.
 */
export const AnimatedText: React.FC<{
	text: string;
	mode?: TextMode;
	delay?: number;
	stagger?: number;
	size?: number;
	color?: string;
	font?: string;
	weight?: number;
	letterSpacing?: number;
	lineHeight?: number;
	align?: 'center' | 'left';
	shadow?: string;
	/** fade/scale everything out starting at this local frame */
	exitAt?: number;
	style?: React.CSSProperties;
}> = ({
	text,
	mode = 'pop',
	delay = 0,
	stagger = 2,
	size = 96,
	color = C.navy,
	font = FONT_DISPLAY,
	weight = 800,
	letterSpacing = 0,
	lineHeight = 1.08,
	align = 'center',
	shadow,
	exitAt,
	style,
}) => {
	const frame = useCurrentFrame();
	const words = text.split(' ');
	let idx = 0;
	const exit = exitAt === undefined ? 0 : interpolate(frame, [exitAt, exitAt + 8], [0, 1], clamp);
	return (
		<div
			style={{
				fontFamily: font,
				fontWeight: weight,
				fontSize: size,
				color,
				lineHeight,
				letterSpacing,
				textAlign: align,
				textShadow: shadow,
				opacity: 1 - exit,
				transform: `scale(${1 - exit * 0.1})`,
				...style,
			}}
		>
			{words.map((w, wi) => {
				const chars = Array.from(w);
				const node = (
					<span key={wi} style={{display: 'inline-block', whiteSpace: 'nowrap'}}>
						{chars.map((ch, ci) => {
							const i = idx++;
							const d = delay + i * stagger;
							const p = pop(frame, d, mode === 'drop' ? {damping: 9, stiffness: 170} : {});
							let transform = '';
							let opacity = 1;
							switch (mode) {
								case 'pop':
									transform = `scale(${p}) rotate(${(1 - p) * (i % 2 ? 25 : -25)}deg)`;
									opacity = Math.min(1, p * 3);
									break;
								case 'drop':
									transform = `translateY(${(1 - p) * -size * 2.2}px) scaleY(${0.9 + 0.1 * p})`;
									opacity = interpolate(frame, [d, d + 3], [0, 1], clamp);
									break;
								case 'rise':
									transform = `translateY(${(1 - p) * size * 0.9}px)`;
									opacity = interpolate(frame, [d, d + 5], [0, 1], clamp);
									break;
								case 'typewriter':
									opacity = frame >= d ? 1 : 0;
									transform = `scale(${frame >= d ? interpolate(frame, [d, d + 4], [1.35, 1], clamp) : 1})`;
									break;
								case 'slideL':
									transform = `translateX(${(1 - p) * -size * 6}px)`;
									opacity = interpolate(frame, [d, d + 4], [0, 1], clamp);
									break;
								case 'slideR':
									transform = `translateX(${(1 - p) * size * 6}px)`;
									opacity = interpolate(frame, [d, d + 4], [0, 1], clamp);
									break;
								case 'stretch':
									transform = `scale(${0.3 + 0.7 * p}, ${p})`;
									opacity = Math.min(1, p * 2);
									break;
							}
							return (
								<span key={ci} style={{display: 'inline-block', transform, opacity, transformOrigin: '50% 80%'}}>
									{ch}
								</span>
							);
						})}
					</span>
				);
				idx++; // the space counts in the stagger
				return (
					<React.Fragment key={wi}>
						{node}
						{wi < words.length - 1 ? ' ' : null}
					</React.Fragment>
				);
			})}
		</div>
	);
};
