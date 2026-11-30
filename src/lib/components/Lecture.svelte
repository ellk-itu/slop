<script lang="ts">
	import { learningStore, setPhase, setLoading, setError, setQuiz, clearProgress, appendThinking, appendResponseText } from '#lib/stores/learning';
	import { apiKeyStore } from '#lib/stores/apiKey';
	import { generateQuiz, generateLectureExplanation } from '#lib/api/claude';
	import { parseParagraphSegments, type ParagraphSegment, type Citation } from '#lib/utils/citations';
	import ThinkingDisplay from './ThinkingDisplay.svelte';
	import SourceCitation from './SourceCitation.svelte';

	let isGeneratingQuiz = $state(false);
	let isGeneratingExplanation = $state(false);
	let lectureExplanation = $state<string | null>(null);
	let showExplanation = $state(false);

	async function handleStartQuiz() {
		if (!$learningStore.lecture) return;

		isGeneratingQuiz = true;
		setLoading(true);
		setError(null);
		clearProgress();

		try {
			const quiz = await generateQuiz($apiKeyStore.key, $learningStore.topic, $learningStore.lecture.content, (data) => {
				if (data.type === 'thinking') {
					appendThinking(data.content);
				} else if (data.type === 'text') {
					appendResponseText(data.content);
				}
			});
			setQuiz(quiz.questions);
			setPhase('quiz');
		} catch (error) {
			const message = error instanceof Error ? error.message : 'Failed to generate quiz';
			setError(message);
		} finally {
			isGeneratingQuiz = false;
			setLoading(false);
		}
	}

	function handleGoBack() {
		setPhase('topic');
	}

	async function handleGenerateExplanation() {
		if (!$learningStore.lecture) return;

		isGeneratingExplanation = true;
		setError(null);

		try {
			const result = await generateLectureExplanation(
				$apiKeyStore.key,
				$learningStore.topic,
				$learningStore.lecture.title,
				$learningStore.lecture.content,
				(data) => {
					// Optional: could display thinking/text in real-time
				}
			);
			lectureExplanation = result.explanation;
			showExplanation = true;
		} catch (error) {
			const message = error instanceof Error ? error.message : 'Failed to generate explanation';
			setError(message);
		} finally {
			isGeneratingExplanation = false;
		}
	}

	/**
	 * Check if paragraph is a heading
	 */
	function isHeading(text: string): boolean {
		return text.startsWith('##');
	}

	/**
	 * Format heading text
	 */
	function formatHeading(text: string): string {
		return text.replace(/^## /, '').replace(/ ##$/, '');
	}
</script>

{#if isGeneratingQuiz && ($learningStore.thinking || $learningStore.responseText)}
	<div class="min-h-screen bg-base-200 p-6">
		<div class="max-w-4xl mx-auto">
			<ThinkingDisplay />
		</div>
	</div>
{:else if $learningStore.lecture}
	<div class="min-h-screen bg-base-100 p-6 lg:p-8">
		<div class="max-w-4xl mx-auto">
			<!-- Header with Back Button -->
			<div class="mb-10 flex items-center justify-between gap-4">
				<button
					class="btn btn-ghost gap-3 text-sm h-11 px-4 rounded-lg"
					onclick={handleGoBack}
					disabled={$learningStore.loading}
				>
					<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
					</svg>
					Back
				</button>
				<div class="badge badge-lg badge-primary rounded-full px-5 py-3 text-sm">{$learningStore.topic}</div>
			</div>

			<!-- Main Lecture Card -->
			<article class="card bg-base-100 shadow-xl rounded-3xl border border-base-300 overflow-hidden">
				<!-- Decorative Header -->
				<div class="h-2 bg-primary"></div>
				
				<div class="card-body p-10 lg:p-12 space-y-8">
					<!-- Title Section -->
					<div class="mb-2">
						<h1 class="text-5xl font-bold text-base-content mb-6">
							{$learningStore.lecture.title}
						</h1>
						<div class="h-1 w-20 bg-primary rounded-full"></div>
					</div>

				<!-- Content with better formatting -->
				<div class="space-y-6 text-base-content/80 leading-relaxed">
					{#each $learningStore.lecture.content.split('\n').filter((p) => p.trim()) as paragraph}
						{#if isHeading(paragraph)}
							<strong style="font-size: 1.1em; display: block; margin-top: 2rem; margin-bottom: 1rem;" class="text-base-content font-bold">
								{formatHeading(paragraph)}
							</strong>
						{:else}
							<p class="mb-5 text-base leading-relaxed">
								{#each parseParagraphSegments(paragraph) as segment}
									{#if segment.type === 'text'}
										{segment.content}
									{:else if segment.type === 'bold'}
										<strong class="font-semibold text-base-content">{segment.content}</strong>
									{:else if segment.type === 'italic'}
										<em class="italic text-base-content">{segment.content}</em>
									{:else if segment.type === 'citation'}
										{@const [source, url] = segment.content.split('|')}
										<SourceCitation source={source} url={url} />
									{/if}
								{/each}
							</p>
						{/if}
					{/each}
				</div>

				<!-- Divider -->
				<div class="border-t border-base-300 my-10"></div>

				<!-- Explanation Section (if visible) -->
				{#if showExplanation && lectureExplanation}
					<div class="mb-10 p-7 bg-secondary/10 rounded-2xl border border-secondary/30">
						<h3 class="text-lg font-bold text-base-content mb-4">Why This Lecture is Structured This Way</h3>
						<p class="text-base-content/80 leading-relaxed whitespace-pre-wrap">{lectureExplanation}</p>
					</div>
				{/if}

				<!-- Action Section -->
				<div class="flex flex-col gap-5 p-7 bg-primary/10 rounded-2xl">
					<div class="flex flex-col sm:flex-row items-center justify-between gap-5">
						<div class="text-base font-semibold text-base-content">Ready to test your knowledge?</div>
						<button 
							class="btn btn-primary h-13 px-10 font-semibold gap-3 rounded-xl shadow-lg hover:shadow-xl"
							onclick={handleStartQuiz} 
							disabled={isGeneratingQuiz}
						>
								{#if isGeneratingQuiz}
									<span class="loading loading-spinner loading-sm"></span>
									<span>Generating Quiz...</span>
								{:else}
									<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
										<path
											stroke-linecap="round"
											stroke-linejoin="round"
											stroke-width="2"
											d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
										/>
									</svg>
									<span>Start Quiz</span>
								{/if}
							</button>
						</div>
					</div>

					<!-- Explanation Button -->
					<div class="flex justify-center pt-3 border-t border-primary/20">
						<button 
							class="btn btn-ghost btn-sm gap-2 rounded-lg text-secondary hover:text-secondary/80 hover:bg-secondary/10"
							onclick={handleGenerateExplanation}
							disabled={isGeneratingExplanation}
						>
							{#if isGeneratingExplanation}
								<span class="loading loading-spinner loading-sm"></span>
								<span>Generating Explanation...</span>
							{:else}
								<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
									<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
								</svg>
								<span>Why This Structure?</span>
							{/if}
						</button>
					</div>
				</div>
			</article>

		{#if $learningStore.error}
			<div class="alert alert-error mt-8 rounded-2xl shadow-md">
				<svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4v2m0 0v.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
				</svg>
				<span>{$learningStore.error}</span>
			</div>
		{/if}
		</div>
	</div>
{/if}
