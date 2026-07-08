import { cellAspect, cellPixelSize, computeSourceRect } from './crop-math';
import type { CellPlacement, MediaImage } from '$lib/state/grid-state.svelte';

export interface ExportableState {
	preset: { width: number; height: number };
	rows: number;
	cols: number;
	gapPx: number;
	backgroundColor: string;
	borderWidth: number;
	borderColor: string;
	placements: Map<string, CellPlacement>;
}

function buildGridCanvas(state: ExportableState, mediaLibrary: MediaImage[]): HTMLCanvasElement {
	const { preset, rows, cols, gapPx, backgroundColor, borderWidth, borderColor, placements } = state;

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

			if (borderWidth > 0) {
				ctx.fillStyle = borderColor;
				const b = borderWidth;
				ctx.fillRect(destX, destY, cellW, b);
				ctx.fillRect(destX, destY + cellH - b, cellW, b);
				ctx.fillRect(destX, destY, b, cellH);
				ctx.fillRect(destX + cellW - b, destY, b, cellH);
			}
		}
	}

	return canvas;
}

async function downloadCanvas(canvas: HTMLCanvasElement, filename: string): Promise<void> {
	const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
	if (!blob) throw new Error('Export failed: canvas.toBlob returned null');

	const url = URL.createObjectURL(blob);
	const a = document.createElement('a');
	a.href = url;
	a.download = filename;
	document.body.appendChild(a);
	a.click();
	a.remove();
	URL.revokeObjectURL(url);
}

export async function exportGrid(state: ExportableState, mediaLibrary: MediaImage[]): Promise<void> {
	const canvas = buildGridCanvas(state, mediaLibrary);
	await downloadCanvas(canvas, `photogrid-${state.preset.width}x${state.preset.height}.png`);
}

export async function exportAllGrids(
	documents: ExportableState[],
	mediaLibrary: MediaImage[]
): Promise<void> {
	for (let i = 0; i < documents.length; i++) {
		const state = documents[i];
		const canvas = buildGridCanvas(state, mediaLibrary);
		await downloadCanvas(canvas, `photogrid-${i + 1}-${state.preset.width}x${state.preset.height}.png`);
		if (i < documents.length - 1) {
			await new Promise((resolve) => setTimeout(resolve, 300));
		}
	}
}
