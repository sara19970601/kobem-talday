import React from 'react';
import {Img, staticFile} from 'remotion';
import {COVER_IMAGE} from '../config';
import {C, FONT_BODY, FONT_DISPLAY} from '../theme';

/**
 * The book cover for the final reveal.
 * - If COVER_IMAGE is set in src/config.ts, the real cover image is shown, untouched.
 * - Otherwise a clearly labelled PLACEHOLDER is drawn (it only repeats the real title,
 *   subtitle and author as text; it is not a cover design and must be replaced).
 */
export const BookCover: React.FC<{width: number; shine?: number}> = ({width, shine = -1}) => {
	const height = Math.round(width * 1.42);
	const shineEl =
		shine >= 0 && shine <= 1 ? (
			<div
				style={{
					position: 'absolute',
					top: -height * 0.2,
					bottom: -height * 0.2,
					width: width * 0.35,
					left: -width * 0.5 + shine * width * 2,
					background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.45), rgba(255,255,255,0))',
					transform: 'rotate(18deg)',
				}}
			/>
		) : null;

	if (COVER_IMAGE) {
		return (
			<div style={{position: 'relative', width, height, borderRadius: 10, overflow: 'hidden', boxShadow: `0 30px 60px rgba(13,23,51,0.35)`}}>
				<Img src={staticFile(COVER_IMAGE)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
				{shineEl}
			</div>
		);
	}

	const u = width / 430; // design unit
	return (
		<div
			style={{
				position: 'relative',
				width,
				height,
				borderRadius: 12 * u,
				overflow: 'hidden',
				background: C.navy,
				boxShadow: `0 ${30 * u}px ${60 * u}px rgba(13,23,51,0.35)`,
				fontFamily: FONT_DISPLAY,
			}}
		>
			{/* spine shading */}
			<div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 26 * u, background: 'linear-gradient(90deg, rgba(0,0,0,0.35), rgba(0,0,0,0))'}} />
			<svg width={width} height={height} viewBox={`0 0 430 ${430 * 1.42}`} style={{position: 'absolute', inset: 0}}>
				<circle cx={360} cy={90} r={120} fill={C.turquoise} opacity={0.9} />
				<circle cx={40} cy={600} r={70} fill={C.coral} opacity={0.9} />
				<circle cx={360} cy={90} r={70} fill="none" stroke={C.yellow} strokeWidth={6} />
			</svg>
			<div style={{position: 'absolute', left: 36 * u, right: 36 * u, top: 150 * u, color: C.white}}>
				<div style={{fontWeight: 900, fontSize: 38 * u, lineHeight: 1.12}}>
					КӨРКЕМ
					<br />
					ШЫҒАРМАНЫ
					<br />
					<span style={{color: C.yellow}}>ТАЛДАУ</span>
				</div>
				<div style={{fontFamily: FONT_BODY, fontWeight: 600, fontSize: 19 * u, lineHeight: 1.35, marginTop: 20 * u, opacity: 0.9}}>
					Мұғалімге арналған
					<br />
					әдістемелік нұсқаулық
				</div>
			</div>
			<div style={{position: 'absolute', left: 36 * u, bottom: 92 * u, fontFamily: FONT_BODY, fontWeight: 700, fontSize: 20 * u, color: C.white}}>Бекжанова Сара</div>

			{/* placeholder marking */}
			<div style={{position: 'absolute', inset: 10 * u, border: `${3 * u}px dashed rgba(255,248,236,0.8)`, borderRadius: 8 * u}} />
			<div
				style={{
					position: 'absolute',
					left: 0,
					right: 0,
					bottom: 22 * u,
					textAlign: 'center',
					fontFamily: FONT_BODY,
					fontWeight: 800,
					fontSize: 16 * u,
					letterSpacing: 1.5 * u,
					color: C.navy,
				}}
			>
				<span style={{background: C.yellow, padding: `${6 * u}px ${14 * u}px`, borderRadius: 6 * u}}>МҰҚАБА ОРНЫ · PLACEHOLDER</span>
			</div>
			{shineEl}
		</div>
	);
};
