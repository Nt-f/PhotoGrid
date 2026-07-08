<script lang="ts">
	import { gridState } from '$lib/state/grid-state.svelte';
	import Toolbar from '$lib/components/Toolbar.svelte';
	import GridTabs from '$lib/components/GridTabs.svelte';
	import MediaLibrary from '$lib/components/MediaLibrary.svelte';
	import GridCanvas from '$lib/components/GridCanvas.svelte';
	import ContextMenu from '$lib/components/ContextMenu.svelte';
	import HotkeyPanel from '$lib/components/HotkeyPanel.svelte';

	const ZOOM_STEP = 0.1;

	function handleKeydown(e: KeyboardEvent) {
		const active = document.activeElement;
		if (
			active instanceof HTMLInputElement ||
			active instanceof HTMLTextAreaElement ||
			active instanceof HTMLSelectElement
		) {
			return;
		}
		if (e.metaKey || e.ctrlKey || e.altKey) return;

		if (e.key === 'Escape') {
			if (gridState.contextMenu) {
				gridState.contextMenu = null;
			} else {
				gridState.clearSelection();
			}
			return;
		}

		if (e.key === '[') {
			e.preventDefault();
			gridState.switchTo(gridState.activeIndex - 1);
			return;
		} else if (e.key === ']') {
			e.preventDefault();
			gridState.switchTo(gridState.activeIndex + 1);
			return;
		}

		if (!gridState.selected) return;

		if (e.key === '+' || e.key === '=') {
			e.preventDefault();
			gridState.zoomSelected(ZOOM_STEP);
		} else if (e.key === '-' || e.key === '_') {
			e.preventDefault();
			gridState.zoomSelected(-ZOOM_STEP);
		} else if (e.key === 'Delete' || e.key === 'Backspace') {
			e.preventDefault();
			gridState.deletePlacement(gridState.selected.row, gridState.selected.col);
		}
	}
</script>

<svelte:head>
	<title>PhotoGrid — Instagram Collage Maker</title>
</svelte:head>

<svelte:window onkeydown={handleKeydown} />

<div class="flex h-screen flex-col bg-neutral-950 text-neutral-100">
	<Toolbar />
	<GridTabs />
	<div class="flex min-h-0 flex-1">
		<MediaLibrary />
		<main class="flex-1 overflow-y-auto p-6">
			<GridCanvas />
		</main>
	</div>
</div>

{#if gridState.contextMenu}
	{@const menu = gridState.contextMenu}
	<ContextMenu
		x={menu.x}
		y={menu.y}
		onDelete={() => gridState.deletePlacement(menu.row, menu.col)}
		onClose={() => (gridState.contextMenu = null)}
	/>
{/if}

<HotkeyPanel />
