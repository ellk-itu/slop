<script lang="ts">
	import { onMount } from 'svelte';
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
	let isDark = $state(false);
	let mounted = $state(false);

	onMount(() => {
		// Load theme preference from localStorage
		const savedTheme = localStorage.getItem('theme') || 'light';
		isDark = savedTheme === 'dark';
		applyTheme(isDark);
		mounted = true;
	});

	function applyTheme(dark: boolean) {
		const html = document.documentElement;
		if (dark) {
			html.setAttribute('data-theme', 'dark');
			localStorage.setItem('theme', 'dark');
		} else {
			html.setAttribute('data-theme', 'light');
			localStorage.setItem('theme', 'light');
		}
	}

	function toggleTheme() {
		isDark = !isDark;
		applyTheme(isDark);
	}
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<nav class="navbar bg-base-100 shadow-lg sticky top-0 z-40 border-b border-base-300">
	<div class="navbar-start">
		<a href="/" class="flex items-center gap-3 px-6 py-3 cursor-pointer">
			<div class="p-2 rounded-lg bg-primary/20">
			<svg class="w-6 h-6" fill="currentColor" viewBox="0 0 128 128">
				<defs>
					<linearGradient id="navLeftPageGradient" x1="0%" y1="0%" x2="100%" y2="100%">
						<stop offset="0%" style="stop-color:#93c5fd;stop-opacity:0.7" />
						<stop offset="100%" style="stop-color:#60a5fa;stop-opacity:0.7" />
					</linearGradient>
					<linearGradient id="navRightPageGradient" x1="0%" y1="0%" x2="100%" y2="100%">
						<stop offset="0%" style="stop-color:#3b82f6;stop-opacity:1" />
						<stop offset="100%" style="stop-color:#1e40af;stop-opacity:1" />
					</linearGradient>
				</defs>
				<!-- Left page (muted) -->
				<path d="M 32 24 Q 28 24 28 28 L 28 100 Q 28 104 32 104 L 60 104 L 60 24 Z" fill="url(#navLeftPageGradient)"/>
				<!-- Right page (full color) -->
				<path d="M 68 24 L 68 104 L 96 104 Q 100 104 100 100 L 100 28 Q 100 24 96 24 Z" fill="url(#navRightPageGradient)"/>
				<!-- Spine/Center line -->
				<line x1="64" y1="24" x2="64" y2="104" stroke="#1e40af" stroke-width="2" opacity="0.8"/>
			</svg>
			</div>
			<span class="text-xl font-bold text-base-content hidden sm:inline">Learning Assistant</span>
		</a>
	</div>

	<div class="navbar-end">
		{#if mounted}
			<button
				class="btn btn-ghost btn-circle"
				onclick={toggleTheme}
				title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
				aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
			>
				{#if isDark}
					<!-- Moon icon (shown in dark mode) -->
					<svg class="w-6 h-6 text-primary" fill="currentColor" viewBox="0 0 24 24">
						<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
					</svg>
				{:else}
					<!-- Sun icon (shown in light mode) -->
					<svg class="w-6 h-6 text-primary" fill="currentColor" viewBox="0 0 24 24">
						<circle cx="12" cy="12" r="5"/>
						<line x1="12" y1="1" x2="12" y2="3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
						<line x1="12" y1="21" x2="12" y2="23" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
						<line x1="4.22" y1="4.22" x2="5.64" y2="5.64" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
						<line x1="18.36" y1="18.36" x2="19.78" y2="19.78" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
						<line x1="1" y1="12" x2="3" y2="12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
						<line x1="21" y1="12" x2="23" y2="12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
						<line x1="4.22" y1="19.78" x2="5.64" y2="18.36" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
						<line x1="18.36" y1="5.64" x2="19.78" y2="4.22" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
					</svg>
				{/if}
			</button>
		{/if}
	</div>
</nav>

{@render children()}
