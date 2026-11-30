<script lang="ts">
    import {
        learningStore,
        setAnswer,
        setPhase,
        setLoading,
        setError,
        setEvaluation,
        clearProgress,
        appendThinking,
        appendResponseText,
    } from "#lib/stores/learning";
    import { apiKeyStore } from "#lib/stores/apiKey";
    import { evaluateAnswers } from "#lib/api/claude";
    import ThinkingDisplay from "./ThinkingDisplay.svelte";

    let isSubmitting = $state(false);

    function getAnswerStatus(questionIndex: number) {
        if (!$learningStore.quiz) return null;
        const question = $learningStore.quiz[questionIndex];
        const selectedAnswer = $learningStore.answers[questionIndex];
        const isCorrect = selectedAnswer === question.correctAnswer;
        const answered = selectedAnswer !== null;

        return { isCorrect, answered, selectedAnswer };
    }

    async function handleSubmit() {
        if (!$learningStore.quiz) return;

        const allAnswered = $learningStore.answers.every((a) => a !== null);
        if (!allAnswered) {
            setError("Please answer all questions before submitting");
            return;
        }

        isSubmitting = true;
        setLoading(true);
        setError(null);
        clearProgress();

        try {
            const answers = $learningStore.quiz.map((q, index) => ({
                questionIndex: index,
                selectedAnswer: $learningStore.answers[index] ?? 0,
                correctAnswer: q.correctAnswer,
            }));

            const evaluation = await evaluateAnswers(
                $apiKeyStore.key,
                $learningStore.topic,
                $learningStore.lecture?.content || "",
                answers,
                (data) => {
                    if (data.type === "thinking") {
                        appendThinking(data.content);
                    } else if (data.type === "text") {
                        appendResponseText(data.content);
                    }
                },
            );

            setEvaluation(evaluation);
            setPhase("evaluation");
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Failed to evaluate answers";
            setError(message);
        } finally {
            isSubmitting = false;
            setLoading(false);
        }
    }

    function handleGoBack() {
        setPhase("lecture");
    }
</script>

{#if isSubmitting && ($learningStore.thinking || $learningStore.responseText)}
    <div class="min-h-screen bg-base-200 p-6">
        <div class="max-w-4xl mx-auto">
            <ThinkingDisplay />
        </div>
    </div>
{:else if $learningStore.quiz}
    <div class="min-h-screen bg-base-100 p-6 lg:p-8">
        <div class="max-w-4xl mx-auto">
            <!-- Header -->
            <div class="mb-10 flex items-center justify-between gap-4">
                <button
                    class="btn btn-ghost gap-3 text-sm h-11 px-4 rounded-lg"
                    onclick={handleGoBack}
                    disabled={$learningStore.loading}
                >
                    <svg
                        class="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            stroke-width="2"
                            d="M15 19l-7-7 7-7"
                        />
                    </svg>
                    Back
                </button>
                <div class="badge badge-lg badge-warning rounded-full px-5 py-3 text-sm">
                    {$learningStore.topic}
                </div>
            </div>

            <!-- Quiz Header Card -->
            <div
                class="card bg-base-100 shadow-lg rounded-2xl border border-base-300 mb-10"
            >
                <div class="card-body p-8">
                    <div class="flex items-center gap-5 mb-6">
                        <div class="p-3 rounded-xl bg-warning/20">
                            <svg
                                class="w-8 h-8 text-warning"
                                fill="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    d="M9 3a1 1 0 11-2 0 1 1 0 012 0zm0 4a1 1 0 11-2 0 1 1 0 012 0zm0 4a1 1 0 11-2 0 1 1 0 012 0zm0 4a1 1 0 11-2 0 1 1 0 012 0zm8-12a1 1 0 11-2 0 1 1 0 012 0zm0 4a1 1 0 11-2 0 1 1 0 012 0zm0 4a1 1 0 11-2 0 1 1 0 012 0zm0 4a1 1 0 11-2 0 1 1 0 012 0z"
                                />
                            </svg>
                        </div>
                        <div>
                            <h1 class="text-3xl font-bold text-base-content">
                                Quiz
                            </h1>
                            <p class="text-sm text-base-content/70 font-medium mt-1">
                                {$learningStore.quiz.length} questions • Answer all to continue
                            </p>
                        </div>
                    </div>
                    <!-- Progress -->
                    <div class="mt-6">
                        <div class="flex justify-between items-center mb-3">
                            <span class="text-xs font-semibold text-base-content/70">Progress</span>
                            <span class="text-xs font-semibold text-base-content/70">{$learningStore.answers.filter((a) => a !== null).length} / {$learningStore.quiz.length}</span>
                        </div>
                        <div class="w-full h-3 bg-base-300 rounded-full overflow-hidden">
                            <div class="h-full bg-warning transition-all duration-300 rounded-full" style="width: {($learningStore.answers.filter((a) => a !== null).length / $learningStore.quiz.length) * 100}%"></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Questions -->
            <div class="space-y-8 mb-10">
                {#each $learningStore.quiz as question, questionIndex}
                    <div
                        class="card bg-base-100 shadow-md rounded-2xl border border-base-300 hover:shadow-lg transition-all duration-200"
                    >
                        <div class="card-body p-8">
                            <div class="flex items-start gap-5 mb-7">
                                <div
                                    class="flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-lg bg-primary text-primary-content font-bold text-sm"
                                >
                                    {questionIndex + 1}
                                </div>
                                <h2 class="text-lg font-semibold text-base-content flex-1 leading-relaxed">
                                    {question.question}
                                </h2>
                            </div>

                            <div class="space-y-4 flex flex-col">
                                {#each question.options as option, optionIndex}
                                    {@const status =
                                        getAnswerStatus(questionIndex)}
                                    {@const isSelected =
                                        $learningStore.answers[
                                            questionIndex
                                        ] === optionIndex}
                                    <label
                                        class="flex items-start gap-5 p-5 border-2 rounded-xl cursor-pointer transition-all duration-200"
                                        class:border-primary={isSelected}
                                        class:border-base-300={!isSelected}
                                        class:hover:border-primary={!isSelected}
                                        style={isSelected ? 'background-color: rgb(var(--p) / 0.05);' : ''}
                                    >
                                        <input
                                            type="radio"
                                            name="question-{questionIndex}"
                                            class="radio mt-1 flex-shrink-0"
                                            checked={isSelected}
                                            onchange={() =>
                                                setAnswer(
                                                    questionIndex,
                                                    optionIndex,
                                                )}
                                            disabled={isSubmitting}
                                        />
                                        <span class="text-base text-base-content/80 leading-relaxed flex-1">
                                            {option}
                                        </span>
                                    </label>
                                {/each}
                            </div>
                        </div>
                    </div>
                {/each}
            </div>

            <!-- Submit Section -->
            <div
                class="card bg-base-100 shadow-lg rounded-2xl border border-base-300"
            >
                <div class="card-body p-8">
                    <div
                        class="flex flex-col sm:flex-row items-center justify-between gap-5"
                    >
                        <div class="text-base font-semibold text-base-content">
                            {$learningStore.answers.filter((a) => a !== null)
                                .length} / {$learningStore.quiz.length} answered
                        </div>
                        <button
                            class="btn btn-success h-13 px-10 font-semibold gap-3 rounded-xl shadow-lg hover:shadow-xl"
                            onclick={handleSubmit}
                            disabled={isSubmitting ||
                                $learningStore.answers.some((a) => a === null)}
                        >
                            {#if isSubmitting}
                                <span class="loading loading-spinner loading-xs"
                                ></span>
                                <span>Evaluating...</span>
                            {:else}
                                <svg
                                    class="w-5 h-5"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        stroke-linecap="round"
                                        stroke-linejoin="round"
                                        stroke-width="2"
                                        d="M5 13l4 4L19 7"
                                    />
                                </svg>
                                <span>Submit Quiz</span>
                            {/if}
                        </button>
                    </div>
                </div>
            </div>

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
