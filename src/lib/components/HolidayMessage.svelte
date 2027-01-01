<script lang="ts">
	let { name }: { name: keyof typeof holidays } = $props();

	const year = new Date().getFullYear();
	const birthYear = 2006;

	// Thanksgiving is the 4th Thursday of November
	const nov1 = new Date(year, 10, 1).getDay();
	const thanksgiving = 22 + ((4 - nov1 + 7) % 7);

	const holidays = {
		newyear: {
			title: 'Happy New Year!! :D',
			month: 0,
			day: 1,
			message: `Another orbit around the sun, ready to see what ${year} brings!!`
		},
		birthday: {
			title: `Yeahhh! I'm ${year - birthYear} years old now!!`,
			month: 9,
			day: 23,
			message: `I'm pretty old, I guess...`
		},
		halloween: {
			title: 'Happy Halloween! o_O',
			month: 9,
			day: 31,
			message: 'Go out in a banana suit today.'
		},
		thanksgiving: {
			title: 'Happy Thanksgiving! (๑ᵔ⤙ᵔ๑)',
			month: 10,
			day: thanksgiving,
			message: 'Get a delicious turkey leg, or a deviled egg... (˶ᵔ ᵕ ᵔ˶)'
		},
		christmas: {
			title: 'Merry Christmas!! (づ ᴗ _ᴗ)づ',
			month: 11,
			day: 25,
			message:
				'Happy holidays to you and your family! Spend some quality time with your close ones!'
		}
	};

	let holiday = $derived(holidays[name]);
	let date = $derived(
		new Date(year, holiday.month, holiday.day).toLocaleDateString('en-US', {
			weekday: 'long',
			month: 'long',
			day: 'numeric',
			year: 'numeric'
		})
	);
</script>

<h1 class="aero-heading">{holiday.title}</h1>
<p>{date}</p>
<p>{holiday.message}</p>

<style>
	h1,
	p {
		text-align: center;
	}
</style>
