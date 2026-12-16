<script lang="ts">
	import { onMount } from 'svelte';

	let file = $state('');
	let text = $state('');
	let copied = $state(false);

	const src = $derived(`/files/${file.split('/').map(encodeURIComponent).join('/')}`);
	const ext = $derived(file.split('.').pop()?.toLowerCase() ?? '');

	onMount(async () => {
		const f = new URLSearchParams(location.search).get('file') ?? '';
		if (f.split('/').includes('..')) return;
		file = f;

		if (['txt', 'md', 'py', 'cpp', 'h', 'ts', 'js', 'json'].includes(ext)) {
			const res = await fetch(src);
			text = res.ok ? await res.text() : 'File not found.';
		}
	});

	async function share() {
		try {
			if (navigator.share) {
				await navigator.share({ title: file, url: location.href });
			} else {
				await navigator.clipboard.writeText(location.href);
				copied = true;
				setTimeout(() => (copied = false), 1500);
			}
		} catch {
			// share cancelled or blocked
		}
	}
</script>

<main class="aero-glass panel">
	<nav>
		<a class="aero-pill aero-pill-ghost" href="/files">Back</a>
		<button type="button" class="aero-pill" onclick={share}>{copied ? 'Copied!' : 'Share'}</button>
		<a class="aero-pill" href={src} download>Download</a>
	</nav>

	<h1 class="aero-heading">{file}</h1>

	{#if !file}
		<p>No file selected.</p>
	{:else if ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].includes(ext)}
		<img {src} alt={file} />
	{:else if ['mp4', 'webm', 'mov'].includes(ext)}
		<video {src} controls></video>
	{:else if ['mp3', 'wav', 'ogg', 'flac'].includes(ext)}
		<audio {src} controls></audio>
	{:else if ext === 'pdf'}
		<iframe {src} title={file}></iframe>
	{:else if text}
		<pre>{text}</pre>
	{:else}
		<p>No preview. Use Download.</p>
	{/if}
</main>

<style>
	.panel {
		width: min(800px, calc(100% - 2rem));
		margin: 4rem auto;
		padding: 1.5rem;
	}
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-bottom: 1rem;
	}
	button {
		cursor: pointer;
	}
	h1 {
		font-size: 1.6rem;
		margin-bottom: 1rem;
		overflow-wrap: anywhere;
	}
	img,
	video,
	audio {
		display: block;
		max-width: 100%;
	}
	iframe {
		width: 100%;
		height: 70vh;
		border: 0;
	}
	pre {
		white-space: pre-wrap;
		overflow-wrap: anywhere;
		padding: 1rem;
		border-radius: 16px;
		background: var(--aero-inset-bg);
	}
</style>
