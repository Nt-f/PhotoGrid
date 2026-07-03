import { SvelteMap } from 'svelte/reactivity';
import { clamp } from '$lib/utils/crop-math';

export interface ResolutionPreset {
	name: string;
	width: number;
	height: number;
}

export const PRESETS: ResolutionPreset[] = [
	{ name: 'Instagram Portrait (1080×1350)', width: 1080, height: 1350 },
	{ name: 'Instagram Square (1080×1080)', width: 1080, height: 1080 },
	{ name: 'Instagram Landscape (1080×566)', width: 1080, height: 566 },
	{ name: 'Instagram Story (1080×1920)', width: 1080, height: 1920 }
];

export interface MediaImage {
	id: string;
	file: File;
	objectURL: string;
	bitmap: ImageBitmap;
	naturalWidth: number;
	naturalHeight: number;
}

export interface CellPlacement {
	imageId: string;
	userZoom: number;
	panXFraction: number;
	panYFraction: number;
}

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 4;
const MIN_GRID = 1;
const MAX_GRID = 12;
const MIN_RESOLUTION = 64;
const MAX_RESOLUTION = 6000;

function clampInt(n: number, min: number, max: number): number {
	return clamp(Math.round(n), min, max);
}

class GridState {
	#rows = $state(3);
	#cols = $state(3);
	gapPx = $state(8);
	presetIndex = $state(0);
	customWidth = $state(1080);
	customHeight = $state(1350);
	backgroundColor = $state('#ffffff');

	mediaLibrary = $state<MediaImage[]>([]);
	placements = new SvelteMap<string, CellPlacement>();
	selected = $state<{ row: number; col: number } | null>(null);
	contextMenu = $state<{ row: number; col: number; x: number; y: number } | null>(null);

	get rows() {
		return this.#rows;
	}
	set rows(n: number) {
		this.#rows = clampInt(n, MIN_GRID, MAX_GRID);
		this.#pruneOutOfBounds();
	}

	get cols() {
		return this.#cols;
	}
	set cols(n: number) {
		this.#cols = clampInt(n, MIN_GRID, MAX_GRID);
		this.#pruneOutOfBounds();
	}

	preset: ResolutionPreset = $derived.by(() =>
		this.presetIndex === -1
			? { name: 'Custom', width: this.customWidth, height: this.customHeight }
			: PRESETS[this.presetIndex]
	);

	setCustomResolution(width: number, height: number) {
		this.customWidth = clampInt(width, MIN_RESOLUTION, MAX_RESOLUTION);
		this.customHeight = clampInt(height, MIN_RESOLUTION, MAX_RESOLUTION);
	}

	key(row: number, col: number): string {
		return `${row},${col}`;
	}

	placementAt(row: number, col: number): CellPlacement | undefined {
		return this.placements.get(this.key(row, col));
	}

	setPlacement(row: number, col: number, imageId: string) {
		this.placements.set(this.key(row, col), {
			imageId,
			userZoom: MIN_ZOOM,
			panXFraction: 0.5,
			panYFraction: 0.5
		});
		this.selected = { row, col };
	}

	deletePlacement(row: number, col: number) {
		this.placements.delete(this.key(row, col));
	}

	zoomSelected(delta: number) {
		if (!this.selected) return;
		const key = this.key(this.selected.row, this.selected.col);
		const placement = this.placements.get(key);
		if (!placement) return;
		this.placements.set(key, {
			...placement,
			userZoom: clamp(placement.userZoom + delta, MIN_ZOOM, MAX_ZOOM)
		});
	}

	panSelected(panXFraction: number, panYFraction: number) {
		if (!this.selected) return;
		const key = this.key(this.selected.row, this.selected.col);
		const placement = this.placements.get(key);
		if (!placement) return;
		this.placements.set(key, {
			...placement,
			panXFraction: clamp(panXFraction, 0, 1),
			panYFraction: clamp(panYFraction, 0, 1)
		});
	}

	selectCell(row: number, col: number) {
		this.selected = { row, col };
	}

	clearSelection() {
		this.selected = null;
	}

	#pruneOutOfBounds() {
		for (const k of [...this.placements.keys()]) {
			const [r, c] = k.split(',').map(Number);
			if (r >= this.#rows || c >= this.#cols) this.placements.delete(k);
		}
		if (this.selected && (this.selected.row >= this.#rows || this.selected.col >= this.#cols)) {
			this.selected = null;
		}
	}

	async importFiles(fileList: FileList) {
		const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
		const newImages = await Promise.all(
			files.map(async (file) => {
				const bitmap = await createImageBitmap(file);
				const media: MediaImage = {
					id: crypto.randomUUID(),
					file,
					objectURL: URL.createObjectURL(file),
					bitmap,
					naturalWidth: bitmap.width,
					naturalHeight: bitmap.height
				};
				return media;
			})
		);
		this.mediaLibrary.push(...newImages);
	}
}

export const gridState = new GridState();
