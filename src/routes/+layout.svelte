<script>
	import { page } from '$app/state';

	let { children } = $props();
	let isAero = $derived(page.route.id?.startsWith('/(aero)'));
</script>

{@render children()}

{#if !isAero}
	<footer>© {new Date().getFullYear()} Hunter Roberson · charmanita.dev</footer>
{/if}

<style>
	footer {
		position: fixed;
		bottom: 0.75rem;
		width: 100%;
		text-align: center;
		font-family: 'Segoe UI', system-ui, sans-serif;
		font-size: 0.75rem;
		color: rgba(255, 255, 255, 0.85);
		text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
		pointer-events: none;
	}
</style>
