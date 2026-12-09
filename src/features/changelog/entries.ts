import type { render } from "astro:content";

export type ChangelogContent = Awaited<ReturnType<typeof render>>["Content"];

export interface ChangelogEntry {
	version: string;
	date: Date;
	title?: string;
	prerelease: boolean;
	url?: string;
	html?: string;
	Content?: ChangelogContent;
}

export function mergeChangelogEntries(manual: ChangelogEntry[], releases: ChangelogEntry[]) {
	const manualVersions = new Set(manual.map(({ version }) => version));
	return [
		...manual,
		...releases.filter(({ version }) => !manualVersions.has(version)),
	].sort((a, b) => b.date.getTime() - a.date.getTime());
}

export function formatChangelogDate(date: Date) {
	return date.toLocaleDateString("en-GB", {
		day: "numeric",
		month: "long",
		year: "numeric",
		timeZone: "UTC",
	});
}
