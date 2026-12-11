/**
 * BOOK COVER
 * ----------
 * No real cover image was found in the project, so the final scene shows a clearly marked
 * PLACEHOLDER cover. To use the real cover:
 *   1. Put the image in public/images/ (e.g. public/images/cover.jpg, portrait, ~1400×2000 px).
 *   2. Set COVER_IMAGE below to its file name, e.g. 'images/cover.jpg'.
 *   3. Re-render. The placeholder label disappears automatically.
 */
export const COVER_IMAGE: string | null = null;

/** Mix levels (0..1). Music is ducked automatically while someone speaks. */
export const MIX = {
	voice: 1,
	music: 0.42,
	musicDucked: 0.11,
	sfx: 0.55,
};
