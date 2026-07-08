<script lang="ts">
	import { gridState } from '$lib/state/grid-state.svelte';
	import { cellAspect } from '$lib/utils/crop-math';
	import GridCell from './GridCell.svelte';

	let containerW = $state(0);

	const displayScale = $derived(containerW > 0 ? containerW / gridState.preset.width : 0);
	const displayGapPx = $derived(gridState.gapPx * displayScale);
	const displayCellW = $derived(
		containerW > 0
			? (containerW - displayGapPx * (gridState.cols - 1)) / gridState.cols
			: 0
	);
	const aspect = $derived(
		cellAspect(
			gridState.preset.width,
			gridState.preset.height,
			gridState.rows,
			gridState.cols,
			gridState.gapPx
		)
	);
	const displayCellH = $derived(aspect > 0 ? displayCellW / aspect : 0);
	const displayBorderPx = $derived(gridState.borderWidth * displayScale);

	function handleWindowClick(e: MouseEvent) {
		const target = e.target as HTMLElement;
		if (!target.closest('[data-grid-cell]') && !target.closest('[data-context-menu]')) {
			gridState.clearSelection();
			gridState.contextMenu = null;
		}
	}
</script>

<svelte:window onclick={handleWindowClick} />

<div
	class="mx-auto"
	style="width:min(100%, 640px); aspect-ratio:{gridState.preset.width}/{gridState.preset
		.height}; background-color:{gridState.backgroundColor};"
	bind:clientWidth={containerW}
>
	{#if containerW > 0}
		<div
			class="grid h-full w-full"
			style="grid-template-columns: repeat({gridState.cols}, 1fr); grid-template-rows: repeat({gridState.rows}, 1fr); gap:{displayGapPx}px;"
		>
			{#each { length: gridState.rows }, row}
				{#each { length: gridState.cols }, col}
					<GridCell
						{row}
						{col}
						{displayCellW}
						{displayCellH}
						{displayBorderPx}
						borderColor={gridState.borderColor}
					/>
				{/each}
			{/each}
		</div>
	{/if}
</div>
