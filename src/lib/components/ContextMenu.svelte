<script lang="ts">
	let {
		x,
		y,
		onDelete,
		onClose
	}: { x: number; y: number; onDelete: () => void; onClose: () => void } = $props();

	let menuEl: HTMLDivElement | undefined = $state();
	let clampedX = $state(0);
	let clampedY = $state(0);

	$effect(() => {
		if (!menuEl) {
			clampedX = x;
			clampedY = y;
			return;
		}
		const { offsetWidth, offsetHeight } = menuEl;
		clampedX = Math.min(x, window.innerWidth - offsetWidth - 8);
		clampedY = Math.min(y, window.innerHeight - offsetHeight - 8);
	});
</script>

<div
	bind:this={menuEl}
	data-context-menu
	class="fixed z-50 min-w-32 rounded border border-white/10 bg-neutral-800 py-1 text-sm text-neutral-100 shadow-lg"
	style="left:{clampedX}px; top:{clampedY}px;"
>
	<button
		onclick={() => {
			onDelete();
			onClose();
		}}
		class="block w-full px-3 py-1.5 text-left text-red-400 hover:bg-neutral-700"
	>
		Delete
	</button>
</div>
