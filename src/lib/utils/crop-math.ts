export function clamp(value: number, min: number, max: number): number {
	return Math.min(max, Math.max(min, value));
}

export function cellPixelSize(
	presetW: number,
	presetH: number,
	rows: number,
	cols: number,
	gapPx: number
): { w: number; h: number } {
	return {
		w: (presetW - gapPx * (cols - 1)) / cols,
		h: (presetH - gapPx * (rows - 1)) / rows
	};
}

export function cellAspect(
	presetW: number,
	presetH: number,
	rows: number,
	cols: number,
	gapPx: number
): number {
	const { w, h } = cellPixelSize(presetW, presetH, rows, cols, gapPx);
	return w / h;
}

export interface SourceRect {
	sx: number;
	sy: number;
	sw: number;
	sh: number;
}

/**
 * Single source of truth for cropping, shared by the DOM display transform
 * and the canvas export draw. Returns a source rect in natural image pixels.
 * Depends only on the cell's aspect ratio, not its absolute pixel size, so
 * the same userZoom/pan fractions produce an identical crop at any scale.
 */
export function computeSourceRect(
	natW: number,
	natH: number,
	aspect: number,
	userZoom: number,
	panXFraction: number,
	panYFraction: number
): SourceRect {
	let baseW: number;
	let baseH: number;
	if (natW / natH > aspect) {
		baseH = natH;
		baseW = natH * aspect;
	} else {
		baseW = natW;
		baseH = natW / aspect;
	}
	const sw = baseW / userZoom;
	const sh = baseH / userZoom;
	const slackX = natW - sw;
	const slackY = natH - sh;
	const sx = clamp(panXFraction, 0, 1) * slackX;
	const sy = clamp(panYFraction, 0, 1) * slackY;
	return { sx, sy, sw, sh };
}

/**
 * Converts a pointer-drag delta (in on-screen display pixels) into a new
 * pan fraction. Dragging the image right reveals more of its left side,
 * so the fraction decreases.
 */
export function panDeltaToFraction(
	prevFraction: number,
	deltaPx: number,
	displayCellSize: number,
	sourceSize: number,
	slack: number
): number {
	if (slack <= 0) return 0.5;
	const scale = displayCellSize / sourceSize;
	return clamp(prevFraction - deltaPx / scale / slack, 0, 1);
}
