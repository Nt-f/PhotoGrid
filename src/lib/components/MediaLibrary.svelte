<script lang="ts">
	import { gridState } from '$lib/state/grid-state.svelte';
	import type { MediaImage } from '$lib/state/grid-state.svelte';

	function handleDragStart(e: DragEvent, media: MediaImage) {
		e.dataTransfer?.setData('text/plain', media.id);
		if (e.dataTransfer) e.dataTransfer.effectAllowed = 'copy';
	}
</script>

<aside class="w-48 shrink-0 overflow-y-auto border-r border-white/10 bg-neutral-900 p-3">
	<h2 class="mb-2 text-xs font-semibold tracking-wide text-neutral-400 uppercase">
		Media Library
	</h2>
	{#if gridState.mediaLibrary.length === 0}
		<p class="text-xs text-neutral-500">Import photos, then drag them onto the grid.</p>
	{:else}
		<div class="grid grid-cols-2 gap-2">
			{#each gridState.mediaLibrary as media (media.id)}
				<img
					src={media.objectURL}
					alt=""
					draggable="true"
					ondragstart={(e) => handleDragStart(e, media)}
					class="aspect-square w-full cursor-grab rounded object-cover ring-1 ring-white/10 active:cursor-grabbing"
				/>
			{/each}
		</div>
	{/if}
</aside>
