<script>
	import { onMount } from 'svelte';

	// This is where my timezone is declared.
	const MY_TIMEZONE = 'America/Chicago';
	const VISITOR_TIMEZONE = '';

	let MyTime = '';
	let visitorTimezone = '';
	let visitorTime = '';

	function updateClock() {
		const now = new Date();

		// Format timezone with abbreviation. "(7:57:00 PM CST)"
		MyTime = new Intl.DateTimeFormat('en-US', {
			timeZone: MY_TIMEZONE,
			hour: 'numeric',
			minute: '2-digit',
			second: '2-digit',
			timeZoneName: 'short'
		}).format(now);

		if (visitorTimezone) {
			visitorTime = new Intl.DateTimeFormat('en-US', {
				timeZone: visitorTimezone,
				hour: 'numeric',
				minute: '2-digit',
				second: '2-digit',
				timeZoneName: 'short'
			}).format(now);
		}
	}
	onMount(() => {
		// Detect your timezone from your browser.
		visitorTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

		updateClock();
		const interval = setInterval(updateClock, 1000);

		// Clean up the timer after destruction.
		return () => clearInterval(interval);
	});
</script>

<div>
	<p>My current time: <strong>{MyTime}</strong></p>
	<p>Your current time: <strong>{visitorTime}</strong></p>
</div>
