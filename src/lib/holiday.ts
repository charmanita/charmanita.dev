export function getHoliday(date = new Date()) {
	const md = new Intl.DateTimeFormat('en-US', {
		timeZone: 'America/Chicago',
		month: '2-digit',
		day: '2-digit'
	}).format(date); // e.g. "10/31"

	if (md === '01/01') return 'newyear';
	if (md === '10/23') return 'birthday';
	if (md.startsWith('10/')) return 'halloween';
	if (md.startsWith('11/')) return 'thanksgiving';
	if (md.startsWith('12/')) return 'christmas';
	return null;
}
