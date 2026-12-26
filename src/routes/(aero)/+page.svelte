<script lang="ts">
	import GlassPanel from '$lib/components/GlassPanel.svelte';
	import Pill from '$lib/components/Pill.svelte';
	import MiiSitter from '$lib/components/MiiSitter.svelte';
	import Clock from '$lib/components/Clock.svelte';
	import { onMount, onDestroy } from 'svelte';

	let presence: any = null;
	let ws: WebSocket;
	let heartbeat: ReturnType<typeof setInterval>;
	let tick: ReturnType<typeof setInterval>;
	let now = Date.now();

	onMount(() => {
		tick = setInterval(() => (now = Date.now()), 1000);

		ws = new WebSocket('wss://api.lanyard.rest/socket');
		ws.onmessage = (e) => {
			const msg = JSON.parse(e.data);
			if (msg.op === 1) {
				heartbeat = setInterval(() => ws.send(JSON.stringify({ op: 3 })), msg.d.heartbeat_interval);
				ws.send(JSON.stringify({ op: 2, d: { subscribe_to_id: '485957450009149451' } }));
			}
			if (msg.op === 0) presence = msg.d;
		};
	});

	onDestroy(() => {
		clearInterval(heartbeat);
		clearInterval(tick);
		ws?.close();
	});

	const labels: Record<string, string> = {
		online: 'Online',
		idle: 'Idle',
		dnd: 'Do Not Disturb',
		offline: 'Offline'
	};

	// Apps that report as "Playing" (type 0) but are really music.
	// Check the names in the console and adjust to match what PreMiD / Apple Music report.
	const musicApps = ['spotify', 'apple music', 'soundcloud', 'cider', 'youtube music'];
	const isMusic = (a: any) => a.type === 2 || musicApps.includes(a.name?.toLowerCase());

	$: allActivities = presence?.activities ?? [];
	$: music = allActivities.filter((a: any) => a.type !== 4 && isMusic(a));
	$: game = allActivities.find((a: any) => a.type === 0 && !isMusic(a));
	$: activities = [...music, ...(game ? [game] : [])];

	$: customStatus = allActivities.find((a: any) => a.type === 4);
	$: emojiUrl = customStatus?.emoji?.id
		? `https://cdn.discordapp.com/emojis/${customStatus.emoji.id}.${customStatus.emoji.animated ? 'gif' : 'png'}?size=32`
		: null;
	$: statusEmoji = customStatus?.emoji && !customStatus.emoji.id ? customStatus.emoji.name : null;
	$: status = presence?.discord_status ?? 'offline';
	$: statusLabel = labels[status] ?? status;
	$: avatarUrl = presence?.discord_user
		? presence.discord_user.avatar
			? `https://cdn.discordapp.com/avatars/${presence.discord_user.id}/${presence.discord_user.avatar}.png?size=128`
			: `https://cdn.discordapp.com/embed/avatars/${Number(BigInt(presence.discord_user.id) % 6n)}.png`
		: null;

	// _now is passed from the template so Svelte re-runs this on every tick
	function elapsedFor(a: any, _now: number): number {
		const s = a.timestamps?.start;
		const e = a.timestamps?.end;
		return s ? Math.max(0, Math.min(_now, e ?? _now) - s) : 0;
	}

	function formatTime(ms: number): string {
		const total = Math.floor(ms / 1000);
		const h = Math.floor(total / 3600);
		const m = Math.floor((total % 3600) / 60);
		const s = String(total % 60).padStart(2, '0');
		return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
	}

	function getActivityImage(activity: any): string | null {
		const img = activity.assets?.large_image;
		if (!img) return null;
		if (img.startsWith('spotify:')) return `https://i.scdn.co/image/${img.replace('spotify:', '')}`;
		if (img.startsWith('mp:external/'))
			return `https://media.discordapp.net/external/${img.replace('mp:external/', '')}`;
		return `https://cdn.discordapp.com/app-assets/${activity.application_id}/${img}.png`;
	}
</script>

<svelte:head>
	<title>charmanita.dev</title>
	<meta property="og:title" content="charmanita.dev" />
	<meta
		property="og:description"
		content="CS student, aspiring SysAdmin, dev on the side with a Raspberry Pi."
	/>
	<meta property="og:url" content="https://charmanita.dev/" />
	<meta property="og:type" content="website" />
	<meta property="og:image" content="https://charmanita.dev/images/og-image.png" />
	<meta name="theme-color" content="#2fb8c9" />
	<meta property="og:site_name" content="charmanita.dev" />
</svelte:head>

<main>
	<GlassPanel>
		<MiiSitter pose="sitting" size="clamp(250px, 40vw, 250px)" lift={90} />
		<div class="brand-row">
			<a href="https://github.com/charmanita">
				<img
					class="avatar"
					src="https://github.com/charmanita.png?size=200"
					alt="Charmanita GitHub Profile Pic"
				/>
			</a>
			<div class="identity">
				<p class="aero-heading name"><a href="/">charmanita<span class="dot">.</span>dev</a></p>
				<div class="user-row">
					<p class="aero-heading username">Hunter Roberson</p>
				</div>
			</div>
		</div>
		<Pill><Clock /></Pill>

		{#if presence}
			<div class="bubble">
				<div class="bubble-status">
					<span class="discord-user">
						{presence?.discord_user?.global_name}
						<a href="https://discord.com/users/485957450009149451"></a>
						@{presence?.discord_user?.username ?? 'charmanita'}
					</span>
				</div>
				<div class="bubble-status">
					<span class="discord-dot {status}"></span>
					{statusLabel}
				</div>

				{#if customStatus && (statusEmoji || emojiUrl || customStatus.state)}
					<div class="bubble-custom">
						{#if emojiUrl}
							<img class="emoji" src={emojiUrl} alt="" />
						{:else if statusEmoji}
							<span>{statusEmoji}</span>
						{/if}
						{#if customStatus.state}<span>{customStatus.state}</span>{/if}
					</div>
				{/if}

				{#each activities as a}
					{@const art = getActivityImage(a)}
					{@const s = a.timestamps?.start}
					{@const e = a.timestamps?.end}
					{@const el = elapsedFor(a, now)}
					<div class="bubble-activity">
						{#if art}
							<img class="activity-art" src={art} alt="" />
						{/if}
						<div class="activity-text">
							<span>{a.name}</span>
							{#if a.details}<span>{a.details}</span>{/if}
							{#if a.state}<span>{a.state}</span>{/if}
							{#if s}
								<span class="activity-time">
									{formatTime(el)}{e ? ` / ${formatTime(e - s)}` : ' elapsed'}
								</span>
							{/if}
							{#if s && e > s}
								<div class="progress-bar">
									<div class="progress-fill" style="width: {(el / (e - s)) * 100}%"></div>
								</div>
							{/if}
						</div>
					</div>
				{/each}
			</div>
		{/if}
		<nav class="pills">
			<Pill href="/about">About</Pill>
			<Pill href="https://blog.charmanita.dev">Blog</Pill>
			<Pill href="https://charmit.charmanita.dev">charmIT</Pill>
			<Pill href="/minecraft-server">Minecraft Server</Pill>
			<Pill href="/activity">GitHub Activity</Pill>
			<Pill href="/status">Bot &amp; Service Status</Pill>
			<Pill href="/snake">Snake Game</Pill>
			<Pill href="/calculator">Calculator</Pill>
			<Pill href="/resume">Resume</Pill>
			<Pill href="/guest-book">Guestbook</Pill>
		</nav>

		<div class="icons">
			<a
				class="aero-icon-btn"
				href="https://github.com/charmanita"
				target="_blank"
				rel="noopener"
				aria-label="GitHub"
			>
				<svg viewBox="0 0 25 25" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
					<path
						d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"
					/>
				</svg>
			</a>
			<a
				class="aero-icon-btn"
				href="https://linkedin.com/in/hunterdroberson"
				target="_blank"
				rel="noopener"
				aria-label="LinkedIn"
			>
				<svg viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
					<path
						d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"
					/>
				</svg>
			</a>
		</div>

		<p class="subtitle">old site layouts live in the archive ↓</p>
		<Pill href="/archive" ghost>archive</Pill>
	</GlassPanel>
	<footer>
		<div class="aero-pill footer-glass">© 2026 Hunter Roberson · charmanita.dev</div>
	</footer>
</main>

<style>
	main {
		position: relative;
		width: 100%;
		min-height: 100vh;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 2rem;
	}

	.activity-time {
		font-variant-numeric: tabular-nums;
	}
	.name {
		font-size: clamp(1.6rem, 5vw, 2.4rem);
	}

	.name a {
		text-decoration: none;
		color: inherit;
	}
	.activity-art {
		width: 44px;
		height: 44px;
		border-radius: 8px;
		object-fit: cover;
		flex-shrink: 0;
	}
	.activity-text {
		display: flex;
		flex-direction: column;
		min-width: 0;
		opacity: 0.85;
	}
	.bubble {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.2rem;
		max-width: 90%;
		padding: 0.6rem 1rem;
		margin-top: 0.6rem;
		border-radius: 1.1rem;
		background: rgba(255, 255, 255, 0.12);
		border: 1px solid rgba(255, 255, 255, 0.25);
		box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.3);
		backdrop-filter: blur(6px);
		font-family: var(--aero-font-display);
		font-size: 0.8rem;
		color: var(--aero-ink-soft);
		text-align: center;
	}

	.bubble-activity {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		margin-top: 0.4rem;
		text-align: left;
		font-size: 0.72rem;
		opacity: 0.8;
	}

	.bubble-status {
		display: flex;
		align-items: center;
		gap: 6px;
		font-weight: 700;
	}

	.bubble-custom {
		display: flex;
		gap: 0.35rem;
	}

	.bubble-activity {
		opacity: 0.8;
		font-size: 0.72rem;
	}
	.content {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1.25rem;
	}
	.dot {
		color: #2fb8c9;
		-webkit-text-fill-color: #2fb8c9;
	}
	.discord-dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		flex-shrink: 0;
	}

	.discord-dot.online {
		background: #00ff88;
	}
	.discord-dot.idle {
		background: #faa61a;
	}
	.discord-dot.dnd {
		background: #f04747;
	}
	.discord-dot.offline {
		background: #747f8d;
	}
	.discord-user {
		display: flex;
		flex-direction: column;
		align-items: center;
		line-height: 1.3;
	}
	.discord-user a,
	.discord-user a:visited {
		color: inherit;
		text-decoration: none;
		transition: transform 0.2s;
	}
	.discord-user a:hover {
		transform: scale(1.06);
	}

	.emoji {
		width: 16px;
		height: 16px;
		vertical-align: middle;
	}
	.pills {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.6rem;
		max-width: 460px;
	}
	.progress-bar {
		width: 160px;
		max-width: 100%;
		height: 6px;
		margin-top: 4px;
		border-radius: 999px;
		background: rgba(255, 255, 255, 0.3);
		box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.2);
		overflow: hidden;
	}

	.progress-fill {
		height: 100%;
		border-radius: inherit;
		background: #2fb8c9;
		transition: width 1s linear;
	}

	.identity {
		display: flex;
		flex-direction: column;
		gap: 2px;
	}
	.icons {
		display: flex;
		gap: 1.4rem;
	}

	.user-row {
		display: flex;
		align-items: center;
		gap: 6px;
	}
	.username {
		font-size: 1rem;
	}
	.subtitle {
		font-family: var(--aero-font-display);
		font-size: 0.7rem;
		color: var(--aero-ink-soft);
		opacity: 0.85;
	}
	.brand-row {
		display: flex;
		align-items: center;
		gap: 12px;
	}
	.avatar {
		width: 100px;
		height: 100px;
		border-radius: 50%;
		object-fit: cover;
		transition: transform 0.2s;
	}
	.avatar:hover {
		transform: scale(1.06);
	}
	footer {
		position: absolute;
		bottom: 1.25rem;
		left: 0;
		width: 100%;
		display: flex;
		justify-content: center;
		z-index: 2;
	}

	.footer-glass {
		font-size: 0.7rem;
		letter-spacing: 0.04em;
	}
</style>
