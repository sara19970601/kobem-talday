import React from 'react';
import {Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Background, blobPath} from '../components/Background';
import {BookCover} from '../components/BookCover';
import {AnimatedText} from '../components/AnimatedText';
import {Sparkle} from '../components/Props';
import {C, FONT_BODY, FONT_DISPLAY} from '../theme';
import {bob, clamp, easeOut, pop} from '../lib/anim';
import {WORKBOOKS} from '../config';

// Workbooks fan out like a hand of cards, pivoting at the bottom of the guide: [dx, rotation]
const FAN: [number, number][] = [
	[-95, -34],
	[-55, -17],
	[75, 24],
];
const WB = {w: 310, h: 440};

const TAG = [
	{word: 'ОҚЫ.', at: 44, bg: C.coral, ink: C.white},
	{word: 'ОЙЛАН.', at: 51, bg: C.turquoise, ink: C.navy},
	{word: 'ТАЛДА.', at: 58, bg: C.navy, ink: C.yellow},
];
export const S6_POPS = TAG.map((t) => t.at);

/** Final reveal: the book cover, title, subtitle, author and the tagline. */
export const Scene6: React.FC = () => {
	const f = useCurrentFrame();
	const coverIn = pop(f, 2, {damping: 13, stiffness: 80, mass: 1.1});
	const disc = easeOut(f, 0, 22);
	const sub = easeOut(f, 24, 12);
	const author = easeOut(f, 32, 12);
	const shine = interpolate(f, [40, 62], [0, 1], clamp);

	return (
		<Background bg={C.yellow} blobs={[C.yellowSoft, '#FFD27A']} decos={false}>
			{/* turquoise disc + soft blob behind the cover */}
			<svg width={1080} height={1920} style={{position: 'absolute'}}>
				<path d={blobPath(540, 805, 330 * disc, f / 30, 4, 8, 0.07)} fill={C.turquoise} />
				<circle cx={540} cy={805} r={390 * disc} fill="none" stroke={C.white} strokeWidth={6} strokeDasharray="4 22" strokeLinecap="round" transform={`rotate(${f * 0.6} 540 805)`} />
			</svg>

			{/* title */}
			<div style={{position: 'absolute', top: 240, left: 50, right: 50}}>
				<AnimatedText text="КӨРКЕМ ШЫҒАРМАНЫ" mode="rise" delay={6} stagger={0.8} size={62} color={C.navy} weight={900} />
				<AnimatedText text="ТАЛДАУ" mode="rise" delay={16} stagger={1.2} size={92} color={C.coral} weight={900} shadow={`5px 6px 0 ${C.navy}`} style={{marginTop: 4}} />
			</div>

			{/* companion workbooks fan out from behind the guide */}
			{WORKBOOKS.slice(0, 3).map((src, i) => {
				const p = pop(f, 14 + i * 4, {damping: 14, stiffness: 110});
				const [dx, rot] = FAN[i];
				return (
					<div
						key={src}
						style={{
							position: 'absolute',
							left: 540 - WB.w / 2 + dx * p,
							top: 500 + 610 - WB.h - 40,
							width: WB.w,
							height: WB.h,
							transform: `rotate(${rot * p + bob(f, 80, 0.8, i)}deg)`,
							transformOrigin: '50% 115%',
							opacity: Math.min(1, p * 1.5),
							borderRadius: 8,
							overflow: 'hidden',
							boxShadow: '0 18px 40px rgba(13,23,51,0.3)',
						}}
					>
						<Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
					</div>
				);
			})}

			{/* cover */}
			<div
				style={{
					position: 'absolute',
					left: 540 - 215,
					top: 500 + bob(f, 60, 6),
					perspective: 1400,
				}}
			>
				<div
					style={{
						transform: `translateY(${(1 - coverIn) * 500}px) rotateY(${(1 - coverIn) * -75}deg) rotateZ(${(1 - coverIn) * 8 - 2 + bob(f, 80, 1)}deg) scale(${0.7 + 0.3 * coverIn})`,
						transformOrigin: '50% 60%',
					}}
				>
					<BookCover width={430} shine={shine} />
				</div>
			</div>

			{/* sparkles */}
			{[{x: 95, y: 600, at: 18}, {x: 985, y: 640, at: 24}, {x: 90, y: 1070, at: 30}, {x: 990, y: 1060, at: 36}].map((s, i) => (
				<div key={i} style={{position: 'absolute', left: s.x, top: s.y, transform: `translate(-50%,-50%) scale(${pop(f, s.at) * (0.85 + 0.25 * Math.sin(f / 5 + i))}) rotate(${f * 3}deg)`}}>
					<Sparkle size={64} color={i % 2 ? C.white : C.coral} />
				</div>
			))}

			{/* subtitle + author */}
			<div
				style={{
					position: 'absolute',
					top: 1160,
					left: 60,
					right: 60,
					textAlign: 'center',
					fontFamily: FONT_BODY,
					fontWeight: 700,
					fontSize: 40,
					lineHeight: 1.25,
					color: C.navy,
					opacity: sub,
					transform: `translateY(${(1 - sub) * 30}px)`,
				}}
			>
				Мұғалімге арналған әдістемелік нұсқаулық
			</div>
			<div
				style={{
					position: 'absolute',
					top: 1225,
					left: 60,
					right: 60,
					textAlign: 'center',
					fontFamily: FONT_BODY,
					fontWeight: 600,
					fontSize: 32,
					color: C.navySoft,
					opacity: author,
					transform: `translateY(${(1 - author) * 30}px)`,
				}}
			>
				Автор-құрастырушы: <b style={{color: C.navy, fontWeight: 800}}>Бекжанова Сара</b>
			</div>

			{/* tagline */}
			<div style={{position: 'absolute', top: 1318, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 18}}>
				{TAG.map((t, i) => {
					const p = pop(f, t.at, {damping: 9, stiffness: 190});
					return (
						<div
							key={i}
							style={{
								fontFamily: FONT_DISPLAY,
								fontWeight: 900,
								fontSize: 50,
								color: t.ink,
								background: t.bg,
								padding: '14px 24px 18px',
								borderRadius: 20,
								border: `5px solid ${C.navy}`,
								boxShadow: `6px 7px 0 ${C.navy}`,
								transform: `scale(${p}) rotate(${(1 - p) * 20 + (i - 1) * 2}deg)`,
								opacity: Math.min(1, p * 2),
							}}
						>
							{t.word}
						</div>
					);
				})}
			</div>
		</Background>
	);
};
