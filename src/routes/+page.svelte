<script lang="ts">
	import { onMount } from 'svelte';
	import { learningStore } from '#lib/stores/learning';
	import { apiKeyStore, setApiKey, loadApiKeyFromStorage, clearApiKey } from '#lib/stores/apiKey';
	import TopicInput from '#lib/components/TopicInput.svelte';
	import Lecture from '#lib/components/Lecture.svelte';
	import Quiz from '#lib/components/Quiz.svelte';
	import Evaluation from '#lib/components/Evaluation.svelte';

	let apiKeyInput = $state('');
	let showKeyInput = $state(false);

	onMount(() => {
		loadApiKeyFromStorage();
		if (!$apiKeyStore.isSet) {
			showKeyInput = true;
		}
	});

	function handleSetApiKey() {
		if (apiKeyInput.trim()) {
			setApiKey(apiKeyInput);
			showKeyInput = false;
		}
	}

	function handleChangeApiKey() {
		clearApiKey();
		apiKeyInput = '';
		showKeyInput = true;
	}
</script>

<svelte:head>
	<title>AI Learning Assistant</title>
</svelte:head>

{#if showKeyInput}
	<div class="min-h-screen bg-base-200 flex items-center justify-center p-4">
		<div class="card bg-base-100 shadow-2xl w-full max-w-md">
			<div class="card-body space-y-6">
				<!-- Header -->
				<div class="text-center space-y-3">
					<h2 class="card-title text-3xl justify-center">Enter API Key</h2>
					<p class="text-sm text-base-content/70">Required to use this learning assistant</p>
				</div>

				<!-- Info Alert -->
				<div class="alert alert-info">
					<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" class="stroke-current shrink-0 w-6 h-6"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
					<div>
						<h3 class="font-bold text-sm">Anthropic API Key Required</h3>
						<div class="text-sm">
							Enter your Anthropic API key to use this learning assistant. Your key is stored locally in your browser.
						</div>
					</div>
				</div>

				<!-- API Key Input -->
				<div class="form-control w-full">
					<label class="label" for="api-key-input">
						<span class="label-text font-semibold">API Key</span>
					</label>
					<input
						id="api-key-input"
						type="password"
						placeholder="sk-ant-..."
						class="input input-bordered w-full"
						bind:value={apiKeyInput}
						onkeydown={(e) => e.key === 'Enter' && handleSetApiKey()}
					/>
					<label class="label" for="api-key-input">
						<span class="label-text-alt">
							<a href="https://console.anthropic.com" class="link link-primary text-xs" target="_blank">
								Get your API key from Anthropic Console
							</a>
						</span>
					</label>
				</div>

				<!-- Submit Button -->
				<button 
					class="btn btn-primary w-full" 
					onclick={handleSetApiKey} 
					disabled={!apiKeyInput.trim()}
				>
					Set API Key
				</button>
			</div>
		</div>
	</div>
{:else}
	<div class="flex flex-col h-full">
		{#if $learningStore.phase === 'topic'}
			<TopicInput />
		{:else if $learningStore.phase === 'lecture'}
			<Lecture />
		{:else if $learningStore.phase === 'quiz'}
			<Quiz />
		{:else if $learningStore.phase === 'evaluation'}
			<Evaluation />
		{/if}
	</div>
{/if}
