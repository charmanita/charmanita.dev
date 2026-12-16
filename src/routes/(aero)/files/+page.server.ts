import { readdirSync, statSync } from 'node:fs';
import type { PageServerLoad } from './$types';

export const prerender = true;

export const load: PageServerLoad = () => {
	const files = readdirSync('static/files', { recursive: true, encoding: 'utf8' })
		.filter((f) => statSync(`static/files/${f}`).isFile())
		.map((f) => f.replaceAll('\\', '/'))
		.sort();

	return { files };
};