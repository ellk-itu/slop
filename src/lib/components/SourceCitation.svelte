<script lang="ts">
	import { onMount } from 'svelte';

	let { source, url }: { source: string; url: string } = $props();
	let isOpen = $state(false);
	let tooltipElement: HTMLDivElement | undefined;

	function toggleTooltip() {
		isOpen = !isOpen;
	}

	function closeTooltip() {
		isOpen = false;
	}

	// Close tooltip when clicking outside
	onMount(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (tooltipElement && !tooltipElement.contains(event.target as Node)) {
				closeTooltip();
			}
		};

		document.addEventListener('click', handleClickOutside);
		return () => document.removeEventListener('click', handleClickOutside);
	});
</script>

<div bind:this={tooltipElement} class="relative inline-block">
	<button
		type="button"
		class="inline-block align-middle ml-1 text-primary hover:text-primary/80 transition-colors cursor-pointer"
		onclick={toggleTooltip}
		title="View source"
		aria-label="View source citation"
		style="width: 1.1em; height: 1.1em; line-height: 1;"
	>
		<svg
			class="w-full h-full"
			fill="none"
			stroke="currentColor"
			viewBox="0 0 24 24"
			stroke-width="2"
		>
			<path stroke-linecap="round" stroke-linejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.546-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
		</svg>
	</button>

	{#if isOpen}
		<div
			class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 p-4 bg-base-100 border border-base-300 rounded-xl shadow-lg z-50"
			style="max-width: min(20rem, 90vw);"
			role="tooltip"
		>
			<div class="flex flex-col gap-3">
				<div>
					<p class="text-xs font-semibold text-base-content/70 uppercase tracking-widest mb-1">Source</p>
					<p class="text-sm font-medium text-base-content">{source}</p>
				</div>
				{#if url}
					<a
						href={url}
						target="_blank"
						rel="noopener noreferrer"
						class="inline-flex items-center gap-2 text-sm text-primary hover:text-primary/80 transition-colors font-semibold"
					>
						Read more
						<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
						</svg>
					</a>
				{/if}
			</div>
		</div>
	{/if}
</div>

<style>
	:global(.source-citation-inline) {
		position: relative;
		display: inline;
	}
</style>
