<script lang="ts">
	import type { PageProps } from './$types';
	import Pill from '$lib/components/Pill.svelte';
	let { data }: PageProps = $props();

	const types: Record<string, string[]> = {
		image: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'],
		video: ['mp4', 'webm', 'mov'],
		audio: ['mp3', 'wav', 'ogg', 'flac'],
		doc: ['pdf', 'txt', 'md', 'docx'],
		code: ['py', 'cpp', 'h', 'ts', 'js', 'json'],
		archive: ['zip', '7z', 'rar', 'gz']
	};

	const getType = (file: string) => {
		const ext = file.split('.').pop()?.toLowerCase() ?? '';
		return Object.keys(types).find((t) => types[t].includes(ext)) ?? 'other';
	};

	const enc = (p: string) => p.split('/').map(encodeURIComponent).join('/');
	const viewUrl = (file: string) => `/view?file=${encodeURIComponent(file)}`;

	let copied = $state('');

	async function share(file: string) {
		const url = new URL(viewUrl(file), location.origin).href;
		try {
			if (navigator.share) {
				await navigator.share({ title: file, url });
			} else {
				await navigator.clipboard.writeText(url);
				copied = file;
				setTimeout(() => (copied = ''), 1500);
			}
		} catch {
			// share cancelled or blocked
		}
	}
</script>

<svelte:head>
	<title>files</title>
</svelte:head>

<main class="aero-glass panel">
	<h1 class="aero-heading">files<span class="dot">.</span></h1>
	<Pill href="/">← charmanita.dev</Pill>

	<ul>
		{#each data.files as file}
			{@const type = getType(file)}
			<li class="row">
				<a class="aero-pill file" href={viewUrl(file)}>
					<span class="badge {type}">{type}</span>
					<span class="name">{file}</span>
				</a>

				<div class="actions">
					<a
						class="aero-icon-btn"
						href="/files/{enc(file)}"
						download
						aria-label="Download {file}"
						title="Download"
					>
						<svg
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<path d="M12 3v12m-5-5 5 5 5-5M4 21h16" />
						</svg>
					</a>
					<button
						type="button"
						class="aero-icon-btn"
						onclick={() => share(file)}
						aria-label="Share {file}"
						title="Share"
					>
						<svg
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							{#if copied === file}
								<path d="M5 12l5 5 9-10" />
							{:else}
								<circle cx="18" cy="5" r="3" />
								<circle cx="6" cy="12" r="3" />
								<circle cx="18" cy="19" r="3" />
								<path d="m8.6 10.5 6.8-4M8.6 13.5l6.8 4" />
							{/if}
						</svg>
					</button>
				</div>
			</li>
		{:else}
			<li>No files yet.</li>
		{/each}
	</ul>
</main>

<style>
	.panel {
		width: min(640px, calc(100% - 2rem));
		margin: 4rem auto;
		padding: 2rem 1.5rem;
	}

	h1 {
		font-size: 2.2rem;
		margin-bottom: 1rem;
	}

	ul {
		list-style: none;
		display: grid;
		gap: 0.6rem;
	}

	.row {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.file {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.4rem 1rem 0.4rem 0.4rem;
	}

	.name {
		min-width: 0;
		overflow-wrap: anywhere;
	}

	.badge {
		--c: #b8ccd4;
		flex-shrink: 0;
		min-width: 4.8rem;
		text-align: center;
		padding: 0.15rem 0.5rem;
		border-radius: 999px;
		border: 1px solid var(--aero-glass-border);
		background: linear-gradient(180deg, rgba(255, 255, 255, 0.7), transparent 55%), var(--c);
		color: #073744;
		font-weight: 600;
	}

	.image {
		--c: #7fe3ae;
	}
	.video {
		--c: #c3b0ff;
	}
	.audio {
		--c: #ff8fb3;
	}
	.doc {
		--c: #8fd3ff;
	}
	.code {
		--c: #ffd980;
	}
	.archive {
		--c: #ffb587;
	}

	.actions {
		display: flex;
		gap: 0.4rem;
		opacity: 0;
		transition: opacity 0.18s ease;
	}

	.row:hover .actions,
	.row:focus-within .actions {
		opacity: 1;
	}

	button.aero-icon-btn {
		cursor: pointer;
	}

	@media (hover: none) {
		.actions {
			opacity: 1;
		}
	}
</style>
