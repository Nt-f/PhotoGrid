import { cellAspect, cellPixelSize, computeSourceRect } from './crop-math';
import type { MediaImage } from '$lib/state/grid-state.svelte';

interface ExportableState {
	preset: { width: number; height: number };
	rows: number;
	cols: number;
	gapPx: number;
	backgroundColor: string;
	placements: Map<string, { imageId: string; userZoom: number; panXFraction: number; panYFraction: number }>;
	mediaLibrary: MediaImage[];
}

export async function exportGrid(state: ExportableState): Promise<void> {
	const { preset, rows, cols, gapPx, backgroundColor, placements, mediaLibrary } = state;

	const canvas = document.createElement('canvas');
	canvas.width = preset.width;
	canvas.height = preset.height;
	const ctx = canvas.getContext('2d');
	if (!ctx) throw new Error('Export failed: could not acquire 2D canvas context');

	ctx.fillStyle = backgroundColor;
	ctx.fillRect(0, 0, canvas.width, canvas.height);

	const { w: cellW, h: cellH } = cellPixelSize(preset.width, preset.height, rows, cols, gapPx);
	const aspect = cellAspect(preset.width, preset.height, rows, cols, gapPx);

	for (let row = 0; row < rows; row++) {
		for (let col = 0; col < cols; col++) {
			const placement = placements.get(`${row},${col}`);
			if (!placement) continue;
			const media = mediaLibrary.find((m) => m.id === placement.imageId);
			if (!media) continue;

			const { sx, sy, sw, sh } = computeSourceRect(
				media.naturalWidth,
				media.naturalHeight,
				aspect,
				placement.userZoom,
				placement.panXFraction,
				placement.panYFraction
			);
			const destX = col * (cellW + gapPx);
			const destY = row * (cellH + gapPx);
			ctx.drawImage(media.bitmap, sx, sy, sw, sh, destX, destY, cellW, cellH);
		}
	}

	const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
	if (!blob) throw new Error('Export failed: canvas.toBlob returned null');

	const url = URL.createObjectURL(blob);
	const a = document.createElement('a');
	a.href = url;
	a.download = `photogrid-${preset.width}x${preset.height}.png`;
	document.body.appendChild(a);
	a.click();
	a.remove();
	URL.revokeObjectURL(url);
}
