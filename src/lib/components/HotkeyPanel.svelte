<script lang="ts">
	const shortcuts: [string, string][] = [
		['Click', 'Select cell'],
		['Drag from library', 'Place photo'],
		['Drag on photo', 'Reposition'],
		['+ / −', 'Zoom in / out'],
		['Delete / Backspace', 'Remove photo'],
		['Right-click', 'Delete via menu'],
		['[ / ]', 'Previous / next grid']
	];
</script>

<div
	class="pointer-events-none fixed right-4 bottom-4 z-40 rounded-lg border border-white/10 bg-neutral-900/90 p-3 text-xs text-neutral-300 shadow-lg backdrop-blur"
>
	<h3 class="mb-1.5 font-semibold tracking-wide text-neutral-400 uppercase">Shortcuts</h3>
	<dl class="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
		{#each shortcuts as [key, desc] (key)}
			<dt class="rounded bg-neutral-800 px-1.5 py-0.5 font-mono text-neutral-200">{key}</dt>
			<dd>{desc}</dd>
		{/each}
	</dl>
</div>
