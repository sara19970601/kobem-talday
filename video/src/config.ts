/**
 * BOOK COVERS
 * -----------
 * COVER_IMAGE is the real cover of the methodological guide, flattened from the author's mockup
 * photo (see README, "Book covers"). Set it to null to fall back to the labelled placeholder.
 * WORKBOOKS are the companion workbooks that fan out behind the guide in the final scene;
 * use an empty array to hide them.
 */
export const COVER_IMAGE: string | null = 'images/cover.jpg';

export const WORKBOOKS: string[] = ['images/workbook-2-4.jpg', 'images/workbook-5-7.jpg', 'images/workbook-8-10.jpg'];

/** Mix levels (0..1). Music is ducked automatically while someone speaks. */
export const MIX = {
	voice: 1,
	music: 0.42,
	musicDucked: 0.11,
	sfx: 0.55,
};
