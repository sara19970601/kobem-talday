import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C, FONT_BODY, FONT_DISPLAY, SCENES} from '../theme';
import {clamp, pop} from '../lib/anim';
import {LINES, lineDuration, wordsFor} from '../lib/lipsync';

const SPEAKER_COLOR: Record<string, string> = {
	pencil: C.yellow,
	book: C.turquoise,
	narrator: C.coral,
};

/**
 * Kazakh subtitles. Anchored to the Instagram-Reels safe area: the box grows upwards from
 * 400 px above the bottom edge, inside 50 px side margins, so it is never covered by the UI
 * and never clipped. The word being spoken is highlighted.
 */
export const Subtitles: React.FC = () => {
	const frame = useCurrentFrame();
	// A subtitle stays up to 14 frames after its line, but never past the end of its scene.
	const lastFrame = (l: (typeof LINES)[number]) => {
		const scene = Object.values(SCENES).find((sc) => l.start >= sc.from && l.start < sc.from + sc.dur);
		const sceneEnd = scene ? scene.from + scene.dur - 2 : Infinity;
		return Math.min(l.start + lineDuration(l) + 14, sceneEnd);
	};
	const line = LINES.find((l) => frame >= l.start - 3 && frame < lastFrame(l));
	if (!line) return null;
	const local = frame - line.start;
	const end = lineDuration(line);
	const inP = pop(frame, line.start - 3, {damping: 14, stiffness: 160});
	const lim = lastFrame(line) - line.start;
	const out = interpolate(local, [Math.min(end + 6, lim - 6), lim], [0, 1], clamp);
	const words = wordsFor(line);
	const color = SPEAKER_COLOR[line.speaker];
	return (
		<div
			style={{
				position: 'absolute',
				left: 50,
				right: 50,
				bottom: 400,
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
				gap: 14,
				opacity: (1 - out) * Math.min(1, inP * 1.5),
				transform: `translateY(${(1 - inP) * 40 + out * 20}px)`,
			}}
		>
			<div
				style={{
					fontFamily: FONT_DISPLAY,
					fontWeight: 700,
					fontSize: 26,
					letterSpacing: 2,
					textTransform: 'uppercase',
					color: C.navy,
					background: color,
					padding: '8px 22px 9px',
					borderRadius: 999,
					border: `4px solid ${C.navy}`,
				}}
			>
				{line.speakerLabel}
			</div>
			<div
				style={{
					background: C.navy,
					borderRadius: 34,
					padding: '22px 30px 24px',
					maxWidth: 980,
					boxShadow: `0 10px 0 ${C.navyDeep}`,
					textAlign: 'center',
					fontFamily: FONT_BODY,
					fontWeight: 700,
					fontSize: 44,
					lineHeight: 1.28,
					color: C.white,
				}}
			>
				{words.map((w, i) => {
					const said = local >= w.start;
					const current = local >= w.start && local < w.end;
					return (
						<React.Fragment key={i}>
							<span
								style={{
									color: current ? color : said ? C.white : 'rgba(255,248,236,0.55)',
								}}
							>
								{w.word}
							</span>
							{i < words.length - 1 ? (/[?!.]$/.test(w.word) && line.text.length > 34 ? <br /> : ' ') : null}
						</React.Fragment>
					);
				})}
			</div>
		</div>
	);
};
