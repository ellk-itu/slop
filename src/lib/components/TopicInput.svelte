<script lang="ts">
	import { learningStore, setTopic, setPhase, setLoading, setError, setLecture, clearProgress, appendThinking, appendResponseText } from '#lib/stores/learning';
	import { apiKeyStore } from '#lib/stores/apiKey';
	import { generateLecture } from '#lib/api/claude';
	import ThinkingDisplay from './ThinkingDisplay.svelte';

	let topic = $state('');
	let isSubmitting = $state(false);

	async function handleSubmit() {
		if (!topic.trim()) {
			return;
		}

		isSubmitting = true;
		setLoading(true);
		setError(null);
		clearProgress();

		try {
			setTopic(topic);
			const lecture = await generateLecture($apiKeyStore.key, topic, (data) => {
				if (data.type === 'thinking') {
					appendThinking(data.content);
				} else if (data.type === 'text') {
					appendResponseText(data.content);
				}
			});
			setLecture(lecture);
			setPhase('lecture');
		} catch (error) {
			const message = error instanceof Error ? error.message : 'Failed to generate lecture';
			setError(message);
		} finally {
			isSubmitting = false;
			setLoading(false);
		}
	}
</script>

{#if isSubmitting && ($learningStore.thinking || $learningStore.responseText)}
	<div class="min-h-screen bg-base-200 p-4">
		<div class="max-w-4xl mx-auto">
			<ThinkingDisplay />
		</div>
	</div>
{:else}
	<div 
		class="min-h-screen flex flex-col items-center justify-center p-4"
		style="background: linear-gradient(135deg, hsl(var(--p)) 0%, hsl(var(--s)) 50%, hsl(var(--a)) 100%);"
	>
		<!-- Decorative elements -->
		<div class="absolute inset-0 overflow-hidden pointer-events-none">
			<div class="absolute top-10 left-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl"></div>
			<div class="absolute bottom-10 right-10 w-72 h-72 bg-secondary/5 rounded-full blur-3xl"></div>
		</div>

		<div class="relative z-10 w-full max-w-md px-4">
			<!-- Header Section -->
			<div class="text-center mb-10">
				<div class="inline-flex items-center justify-center p-5 rounded-3xl bg-primary/10 backdrop-blur-md mb-6">
					<svg class="w-14 h-14" fill="currentColor" viewBox="0 0 128 128">
						<defs>
							<linearGradient id="inputLeftPageGradient" x1="0%" y1="0%" x2="100%" y2="100%">
								<stop offset="0%" style="stop-color:rgb(59, 130, 246);stop-opacity:0.4" />
								<stop offset="100%" style="stop-color:rgb(59, 130, 246);stop-opacity:0.5" />
							</linearGradient>
							<linearGradient id="inputRightPageGradient" x1="0%" y1="0%" x2="100%" y2="100%">
								<stop offset="0%" style="stop-color:rgb(59, 130, 246);stop-opacity:1" />
								<stop offset="100%" style="stop-color:rgb(30, 64, 175);stop-opacity:1" />
							</linearGradient>
						</defs>
						<!-- Left page (muted) -->
						<path d="M 32 24 Q 28 24 28 28 L 28 100 Q 28 104 32 104 L 60 104 L 60 24 Z" fill="url(#inputLeftPageGradient)"/>
						<!-- Right page (full color) -->
						<path d="M 68 24 L 68 104 L 96 104 Q 100 104 100 100 L 100 28 Q 100 24 96 24 Z" fill="url(#inputRightPageGradient)"/>
						<!-- Spine/Center line -->
						<line x1="64" y1="24" x2="64" y2="104" stroke="rgb(30, 64, 175)" stroke-width="2" opacity="0.8"/>
					</svg>
				</div>
				<h1 class="text-5xl font-bold text-base-content mb-3">Learn Something New</h1>
				<p class="text-base-content/70 text-lg">Start your learning journey today</p>
			</div>

			<!-- Main Card -->
			<div class="card bg-base-100 shadow-2xl border border-base-300 rounded-2xl">
				<div class="card-body p-8 space-y-7">
					<form onsubmit={(e) => { e.preventDefault(); handleSubmit(); }} class="space-y-7">
						<!-- Topic Input -->
						<div class="form-control w-full">
							<label class="label pb-3" for="topic">
								<span class="label-text font-semibold text-base">What topic interests you?</span>
							</label>
							<div class="relative">
								<svg class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
									<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
								</svg>
								<input
									id="topic"
									type="text"
									placeholder="e.g., Quantum Computing, Photosynthesis..."
									class="input input-bordered input-lg w-full pl-12 rounded-xl focus:input-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
									bind:value={topic}
									disabled={isSubmitting}
									autocomplete="off"
								/>
							</div>
						</div>

					<!-- Submit Button -->
					<button
						type="submit"
						class="btn btn-primary btn-lg w-full gap-3 font-semibold shadow-lg hover:shadow-xl"
						disabled={isSubmitting || !topic.trim()}
					>
							{#if isSubmitting}
								<span class="loading loading-spinner loading-sm"></span>
								<span>Generating Lecture...</span>
							{:else}
								<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
									<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
								</svg>
								<span>Get Started</span>
							{/if}
						</button>
					</form>

					<!-- Error Alert -->
					{#if $learningStore.error}
						<div class="alert alert-error shadow-lg">
							<svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4v2m0 0v.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
							</svg>
							<span>{$learningStore.error}</span>
						</div>
					{/if}

					<!-- Tips Section -->
					<div class="divider my-2"></div>
					<div class="pt-2">
						<p class="text-xs font-semibold text-base-content/60 uppercase tracking-widest mb-4">Try topics like:</p>
						<div class="flex flex-wrap gap-3">
							<button type="button" onclick={() => topic = 'Machine Learning'} class="badge badge-lg badge-outline border-secondary text-secondary cursor-pointer hover:border-secondary/80 hover:text-secondary/80 transition-all rounded-lg px-4 py-3 font-medium">
								Machine Learning
							</button>
							<button type="button" onclick={() => topic = 'Ancient Rome'} class="badge badge-lg badge-outline border-secondary text-secondary cursor-pointer hover:border-secondary/80 hover:text-secondary/80 transition-all rounded-lg px-4 py-3 font-medium">
								Ancient Rome
							</button>
							<button type="button" onclick={() => topic = 'Climate Change'} class="badge badge-lg badge-outline border-secondary text-secondary cursor-pointer hover:border-secondary/80 hover:text-secondary/80 transition-all rounded-lg px-4 py-3 font-medium">
								Climate Change
							</button>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
{/if}
