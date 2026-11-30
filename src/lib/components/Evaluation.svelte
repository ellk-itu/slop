<script lang="ts">
	import { learningStore, resetSession } from '#lib/stores/learning';

	function getScoreColor(score: number) {
		if (score >= 80) return 'success';
		if (score >= 60) return 'warning';
		return 'error';
	}

	function handleStartOver() {
		resetSession();
	}
</script>

{#if $learningStore.evaluation}
	<div class="min-h-screen bg-base-100 p-6 lg:p-8 flex flex-col items-center justify-center">
		<!-- Decorative elements -->
		<div class="absolute inset-0 overflow-hidden pointer-events-none">
			<div class="absolute top-20 right-20 w-96 h-96 bg-success/5 rounded-full blur-3xl"></div>
			<div class="absolute bottom-20 left-20 w-96 h-96 bg-primary/5 rounded-full blur-3xl"></div>
		</div>

		<div class="relative z-10 w-full max-w-3xl px-4">
			<!-- Success Celebration Card -->
			<div class="card bg-base-100 shadow-2xl rounded-3xl border border-base-300 overflow-hidden">
				<!-- Decorative top bar -->
				<div class="h-2 bg-success"></div>

				<div class="card-body space-y-9 p-10 lg:p-12">
					<!-- Header -->
					<div class="text-center space-y-4">
						<h1 class="text-6xl font-bold text-base-content">
							Quiz Complete! 🎉
						</h1>
						<p class="text-xl text-base-content/70 font-semibold">{$learningStore.topic}</p>
					</div>

				<!-- Score Section - Large and Prominent -->
				<div class="p-10 rounded-3xl bg-success/10 border border-success/30">
					<div class="text-center space-y-4">
						<div class="text-sm font-bold text-base-content/70 uppercase tracking-widest">Your Score</div>
						<div class="text-7xl font-bold">
							<span class="text-success">
								{$learningStore.evaluation.score}%
							</span>
						</div>
						<div class="text-lg font-semibold pt-2">
							{#if $learningStore.evaluation.score >= 80}
								<span class="text-success">🌟 Excellent work!</span>
							{:else if $learningStore.evaluation.score >= 60}
								<span class="text-warning">👍 Good effort!</span>
							{:else}
								<span class="text-error">💪 Keep practicing!</span>
							{/if}
						</div>
					</div>
				</div>

				<!-- Divider -->
				<div class="border-t border-base-300"></div>

				<!-- Feedback Section -->
				<div class="p-8 rounded-2xl bg-info/10 border border-info/30">
					<h2 class="text-lg font-semibold text-base-content flex items-center gap-4 mb-5">
						<div class="p-3 rounded-lg bg-info/20">
							<svg class="w-6 h-6 text-info" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
							</svg>
						</div>
						Feedback
					</h2>
					<p class="text-base text-base-content/80 leading-relaxed">{$learningStore.evaluation.feedback}</p>
				</div>

				<!-- Two Column Layout for Strengths and Areas -->
				<div class="grid md:grid-cols-2 gap-8">
					<!-- Strengths -->
					<div class="p-8 rounded-2xl bg-success/10 border border-success/30">
						<h2 class="text-lg font-semibold text-base-content flex items-center gap-4 mb-6">
							<div class="p-3 rounded-lg bg-success/20">
								<svg class="w-6 h-6 text-success" fill="currentColor" viewBox="0 0 24 24">
									<path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
								</svg>
							</div>
							Strengths
						</h2>
						<ul class="space-y-3">
							{#each $learningStore.evaluation.strengths as strength}
								<li class="flex gap-4 items-start p-4 rounded-xl bg-base-100 hover:bg-base-200 transition-colors">
									<svg class="w-5 h-5 text-success flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 24 24">
										<path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
									</svg>
									<span class="text-sm text-base-content/80 leading-relaxed">{strength}</span>
								</li>
							{/each}
						</ul>
					</div>

					<!-- Areas for Improvement -->
					<div class="p-8 rounded-2xl bg-warning/10 border border-warning/30">
						<h2 class="text-lg font-semibold text-base-content flex items-center gap-4 mb-6">
							<div class="p-3 rounded-lg bg-warning/20">
								<svg class="w-6 h-6 text-warning" fill="none" stroke="currentColor" viewBox="0 0 24 24">
									<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
								</svg>
							</div>
							Room to Grow
						</h2>
						<ul class="space-y-3">
							{#each $learningStore.evaluation.areasForImprovement as area}
								<li class="flex gap-4 items-start p-4 rounded-xl bg-base-100 hover:bg-base-200 transition-colors">
									<svg class="w-5 h-5 text-warning flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
										<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
									</svg>
									<span class="text-sm text-base-content/80 leading-relaxed">{area}</span>
								</li>
							{/each}
						</ul>
					</div>
				</div>

				<!-- Actions -->
				<div class="flex flex-col sm:flex-row gap-5 pt-8">
					<button class="btn btn-ghost flex-1 h-13 px-8 font-semibold gap-3 rounded-xl shadow-md hover:shadow-lg" onclick={handleStartOver}>
						<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
						</svg>
						Learn Something Else
					</button>
					<a href="/" class="btn btn-primary flex-1 h-13 px-8 font-semibold gap-3 rounded-xl shadow-lg hover:shadow-xl flex items-center justify-center">
						<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-3m0 0l7-4 7 4M5 9v10a1 1 0 001 1h12a1 1 0 001-1V9m-9 11l4-4" />
						</svg>
						Home
					</a>
				</div>
				</div>
			</div>
		</div>
	</div>
{/if}
