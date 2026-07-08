<script lang="ts">
	import { gridState } from '$lib/state/grid-state.svelte';
	import { computeSourceRect, panDeltaToFraction } from '$lib/utils/crop-math';

	let {
		row,
		col,
		displayCellW,
		displayCellH,
		displayBorderPx,
		borderColor
	}: {
		row: number;
		col: number;
		displayCellW: number;
		displayCellH: number;
		displayBorderPx: number;
		borderColor: string;
	} = $props();

	const placement = $derived(gridState.placementAt(row, col));
	const media = $derived(
		placement ? gridState.mediaLibrary.find((m) => m.id === placement.imageId) : undefined
	);
	const isSelected = $derived(
		gridState.selected?.row === row && gridState.selected?.col === col
	);
	const aspect = $derived(displayCellH > 0 ? displayCellW / displayCellH : 1);

	const sourceRect = $derived(
		media && placement
			? computeSourceRect(
					media.naturalWidth,
					media.naturalHeight,
					aspect,
					placement.userZoom,
					placement.panXFraction,
					placement.panYFraction
				)
			: null
	);

	const imgScale = $derived(sourceRect && sourceRect.sw > 0 ? displayCellW / sourceRect.sw : 1);
	const imgTranslateX = $derived(sourceRect ? -sourceRect.sx * imgScale : 0);
	const imgTranslateY = $derived(sourceRect ? -sourceRect.sy * imgScale : 0);

	let dragging = false;
	let dragStartX = 0;
	let dragStartY = 0;
	let dragStartPanX = 0;
	let dragStartPanY = 0;
	let dragSw = 0;
	let dragSh = 0;
	let dragSlackX = 0;
	let dragSlackY = 0;

	function handlePointerDown(e: PointerEvent) {
		gridState.selectCell(row, col);
		if (!placement || !media || !sourceRect) return;
		e.preventDefault();
		(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
		dragging = true;
		dragStartX = e.clientX;
		dragStartY = e.clientY;
		dragStartPanX = placement.panXFraction;
		dragStartPanY = placement.panYFraction;
		dragSw = sourceRect.sw;
		dragSh = sourceRect.sh;
		dragSlackX = media.naturalWidth - sourceRect.sw;
		dragSlackY = media.naturalHeight - sourceRect.sh;
	}

	function handlePointerMove(e: PointerEvent) {
		if (!dragging) return;
		const deltaX = e.clientX - dragStartX;
		const deltaY = e.clientY - dragStartY;
		const newX = panDeltaToFraction(dragStartPanX, deltaX, displayCellW, dragSw, dragSlackX);
		const newY = panDeltaToFraction(dragStartPanY, deltaY, displayCellH, dragSh, dragSlackY);
		gridState.panSelected(newX, newY);
	}

	function endDrag() {
		dragging = false;
	}

	function handleDragOver(e: DragEvent) {
		e.preventDefault();
	}

	function handleDrop(e: DragEvent) {
		e.preventDefault();
		const id = e.dataTransfer?.getData('text/plain');
		if (id) gridState.setPlacement(row, col, id);
	}

	function handleContextMenu(e: MouseEvent) {
		if (!placement) return;
		e.preventDefault();
		gridState.contextMenu = { row, col, x: e.clientX, y: e.clientY };
	}
</script>

<div
	data-grid-cell
	class="relative h-full w-full overflow-hidden bg-neutral-800 {isSelected
		? 'ring-2 ring-inset ring-sky-400'
		: 'ring-1 ring-inset ring-white/10'}"
	role="button"
	tabindex="0"
	onpointerdown={handlePointerDown}
	onpointermove={handlePointerMove}
	onpointerup={endDrag}
	onpointercancel={endDrag}
	ondragover={handleDragOver}
	ondrop={handleDrop}
	oncontextmenu={handleContextMenu}
>
	{#if media && sourceRect}
		<img
			src={media.objectURL}
			alt=""
			draggable="false"
			class="absolute top-0 left-0 origin-top-left select-none"
			style="width:{media.naturalWidth}px;height:{media.naturalHeight}px;max-width:none;max-height:none;transform:translate({imgTranslateX}px,{imgTranslateY}px) scale({imgScale});touch-action:none;-webkit-user-drag:none;"
		/>
	{:else}
		<div class="pointer-events-none flex h-full w-full items-center justify-center text-neutral-600">
			<svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.5">
				<path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
			</svg>
		</div>
	{/if}
	{#if media && displayBorderPx > 0}
		<div
			class="pointer-events-none absolute inset-0"
			style="box-shadow: inset 0 0 0 {displayBorderPx}px {borderColor};"
		></div>
	{/if}
</div>
