<script lang="ts">
	import { learningStore } from '#lib/stores/learning';

	let thinkingElement = $state<HTMLDivElement | undefined>();
	let responseElement = $state<HTMLDivElement | undefined>();

	$effect(() => {
		if (thinkingElement) {
			thinkingElement.scrollTop = thinkingElement.scrollHeight;
		}
		if (responseElement) {
			responseElement.scrollTop = responseElement.scrollHeight;
		}
	});
</script>

<div class="space-y-7">
	{#if $learningStore.thinking}
		<div class="card bg-base-100 shadow-lg rounded-2xl border border-base-300 overflow-hidden">
			<div class="bg-primary/10 border-b border-primary/30 p-6 flex items-center gap-4">
				<div class="p-3 rounded-lg bg-primary/20">
					<svg class="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5a4 4 0 100-8 4 4 0 000 8z" />
					</svg>
				</div>
				<h2 class="text-lg font-semibold text-base-content">Claude's Thinking Process</h2>
				<div class="loading loading-spinner loading-xs ml-auto text-primary"></div>
			</div>
			<div class="card-body p-7">
				<div
					bind:this={thinkingElement}
					class="bg-base-200 p-6 rounded-xl text-xs overflow-y-auto font-mono text-base-content/70 border border-base-300 leading-relaxed"
				>
					{$learningStore.thinking}
				</div>
			</div>
		</div>
	{/if}

	{#if $learningStore.responseText}
		<div class="card bg-base-100 shadow-lg rounded-2xl border border-base-300 overflow-hidden">
			<div class="bg-success/10 border-b border-success/30 p-6 flex items-center gap-4">
				<div class="p-3 rounded-lg bg-success/20">
					<svg class="w-6 h-6 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
					</svg>
				</div>
				<h2 class="text-lg font-semibold text-base-content">Generating Response</h2>
				<div class="loading loading-spinner loading-xs ml-auto text-success"></div>
			</div>
			<div class="card-body p-7">
				<div
					bind:this={responseElement}
					class="bg-base-200 p-6 rounded-xl text-sm overflow-y-auto whitespace-pre-wrap text-base-content/80 border border-base-300 leading-relaxed"
				>
					{$learningStore.responseText}
				</div>
			</div>
		</div>
	{/if}

	<div class="card bg-base-100 shadow-md rounded-2xl border border-base-300">
		<div class="card-body p-6">
			<div class="flex items-center gap-4">
				<div class="loading loading-bars loading-xs text-primary"></div>
				<span class="text-sm font-semibold text-base-content">Processing your request...</span>
				<div class="ml-auto text-xs text-base-content/50 font-mono">Running adaptive thinking</div>
			</div>
		</div>
	</div>
</div>
