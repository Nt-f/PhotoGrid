<script lang="ts">
	import { gridState, PRESETS } from '$lib/state/grid-state.svelte';
	import { exportGrid, exportAllGrids } from '$lib/utils/export';

	let fileInput: HTMLInputElement | undefined = $state();
	let exporting = $state(false);

	function handleImportClick() {
		fileInput?.click();
	}

	function handleFileChange(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		if (input.files && input.files.length > 0) {
			gridState.importFiles(input.files);
		}
		input.value = '';
	}

	function handlePresetChange(e: Event) {
		gridState.presetIndex = Number((e.currentTarget as HTMLSelectElement).value);
	}

	async function handleExport() {
		exporting = true;
		try {
			await exportGrid(gridState, gridState.mediaLibrary);
		} finally {
			exporting = false;
		}
	}

	async function handleExportAll() {
		exporting = true;
		try {
			await exportAllGrids(gridState.documents, gridState.mediaLibrary);
		} finally {
			exporting = false;
		}
	}
</script>

<div class="flex flex-wrap items-end gap-4 border-b border-white/10 bg-neutral-900 p-4 text-sm text-neutral-200">
	<label class="flex flex-col gap-1">
		<span class="text-xs text-neutral-400">Rows</span>
		<input
			type="number"
			min="1"
			max="12"
			value={gridState.rows}
			onchange={(e) => (gridState.rows = Number((e.currentTarget as HTMLInputElement).value))}
			class="w-16 rounded border border-white/10 bg-neutral-800 px-2 py-1"
		/>
	</label>

	<label class="flex flex-col gap-1">
		<span class="text-xs text-neutral-400">Columns</span>
		<input
			type="number"
			min="1"
			max="12"
			value={gridState.cols}
			onchange={(e) => (gridState.cols = Number((e.currentTarget as HTMLInputElement).value))}
			class="w-16 rounded border border-white/10 bg-neutral-800 px-2 py-1"
		/>
	</label>

	<label class="flex flex-col gap-1">
		<span class="text-xs text-neutral-400">Gap (px)</span>
		<input
			type="number"
			min="0"
			max="200"
			value={gridState.gapPx}
			onchange={(e) => (gridState.gapPx = Number((e.currentTarget as HTMLInputElement).value))}
			class="w-16 rounded border border-white/10 bg-neutral-800 px-2 py-1"
		/>
	</label>

	<label class="flex flex-col gap-1">
		<span class="text-xs text-neutral-400">Resolution</span>
		<select
			value={gridState.presetIndex}
			onchange={handlePresetChange}
			class="rounded border border-white/10 bg-neutral-800 px-2 py-1"
		>
			{#each PRESETS as preset, i (preset.name)}
				<option value={i}>{preset.name}</option>
			{/each}
			<option value={-1}>Custom</option>
		</select>
	</label>

	{#if gridState.presetIndex === -1}
		<label class="flex flex-col gap-1">
			<span class="text-xs text-neutral-400">Width</span>
			<input
				type="number"
				min="64"
				max="6000"
				value={gridState.customWidth}
				onchange={(e) =>
					gridState.setCustomResolution(
						Number((e.currentTarget as HTMLInputElement).value),
						gridState.customHeight
					)}
				class="w-20 rounded border border-white/10 bg-neutral-800 px-2 py-1"
			/>
		</label>
		<label class="flex flex-col gap-1">
			<span class="text-xs text-neutral-400">Height</span>
			<input
				type="number"
				min="64"
				max="6000"
				value={gridState.customHeight}
				onchange={(e) =>
					gridState.setCustomResolution(
						gridState.customWidth,
						Number((e.currentTarget as HTMLInputElement).value)
					)}
				class="w-20 rounded border border-white/10 bg-neutral-800 px-2 py-1"
			/>
		</label>
	{/if}

	<label class="flex flex-col gap-1">
		<span class="text-xs text-neutral-400">Background</span>
		<input
			type="color"
			bind:value={gridState.backgroundColor}
			class="h-8 w-12 rounded border border-white/10 bg-neutral-800"
		/>
	</label>

	<label class="flex flex-col gap-1">
		<span class="text-xs text-neutral-400">Border (px)</span>
		<input
			type="number"
			min="0"
			max="100"
			value={gridState.borderWidth}
			onchange={(e) => (gridState.borderWidth = Number((e.currentTarget as HTMLInputElement).value))}
			class="w-16 rounded border border-white/10 bg-neutral-800 px-2 py-1"
		/>
	</label>

	<label class="flex flex-col gap-1">
		<span class="text-xs text-neutral-400">Border Color</span>
		<input
			type="color"
			bind:value={gridState.borderColor}
			class="h-8 w-12 rounded border border-white/10 bg-neutral-800"
		/>
	</label>

	<div class="ml-auto flex gap-2">
		<input
			bind:this={fileInput}
			type="file"
			accept="image/*"
			multiple
			class="hidden"
			onchange={handleFileChange}
		/>
		<button
			onclick={handleImportClick}
			class="rounded bg-neutral-700 px-4 py-2 font-medium hover:bg-neutral-600"
		>
			Import Images
		</button>
		<button
			onclick={handleExport}
			disabled={exporting}
			class="rounded bg-sky-600 px-4 py-2 font-medium hover:bg-sky-500 disabled:opacity-50"
		>
			{exporting ? 'Exporting…' : 'Export PNG'}
		</button>
		<button
			onclick={handleExportAll}
			disabled={exporting}
			class="rounded bg-neutral-700 px-4 py-2 font-medium hover:bg-neutral-600 disabled:opacity-50"
		>
			{exporting ? 'Exporting…' : 'Export All'}
		</button>
	</div>
</div>
