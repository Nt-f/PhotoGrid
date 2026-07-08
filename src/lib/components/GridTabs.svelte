<script lang="ts">
	import { gridState } from '$lib/state/grid-state.svelte';
</script>

<div
	class="flex items-center gap-2 border-b border-white/10 bg-neutral-900 px-4 py-2 text-sm text-neutral-200"
>
	<div class="flex flex-1 flex-wrap gap-1">
		{#each gridState.documents as _, i (i)}
			<div class="flex items-center">
				<button
					onclick={() => gridState.switchTo(i)}
					class="rounded-l px-3 py-1 {i === gridState.activeIndex
						? 'bg-sky-600 text-white'
						: 'bg-neutral-800 hover:bg-neutral-700'}"
				>
					Grid {i + 1}
				</button>
				<button
					onclick={() => gridState.deleteDocument(i)}
					disabled={gridState.documents.length <= 1}
					class="rounded-r px-2 py-1 {i === gridState.activeIndex
						? 'bg-sky-600 text-white'
						: 'bg-neutral-800 hover:bg-neutral-700'} disabled:opacity-30"
					aria-label="Delete grid {i + 1}"
				>
					×
				</button>
			</div>
		{/each}
	</div>
	<button
		onclick={() => gridState.duplicateDocument(gridState.activeIndex)}
		class="rounded bg-neutral-700 px-3 py-1.5 font-medium hover:bg-neutral-600"
	>
		Duplicate
	</button>
	<button
		onclick={() => gridState.addDocument()}
		class="rounded bg-neutral-700 px-3 py-1.5 font-medium hover:bg-neutral-600"
	>
		+ Add
	</button>
</div>
