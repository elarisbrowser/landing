import { defineCollection } from "astro:content";
import { glob, type Loader } from "astro/loaders";
import { z } from "astro/zod";
import { GITHUB_REPO } from "./config/site";

/** Manual entries: add a Markdown file to src/content/changelog/ (see README). */
const changelog = defineCollection({
	loader: glob({ pattern: "**/*.md", base: "./src/content/changelog" }),
	schema: z.object({
		version: z.string(),
		date: z.coerce.date(),
		title: z.string().optional(),
		prerelease: z.boolean().default(false),
	}),
});

interface GitHubRelease {
	tag_name: string;
	name: string | null;
	body: string | null;
	html_url: string;
	published_at: string | null;
	draft: boolean;
	prerelease: boolean;
}

/** GitHub Releases, fetched at build time. Failures are logged and leave the collection empty. */
const releases: Loader = {
	name: "github-releases",
	load: async ({ store, logger, renderMarkdown, generateDigest }) => {
		const headers: Record<string, string> = { Accept: "application/vnd.github+json" };
		if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

		let data: GitHubRelease[];
		try {
			const response = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/releases?per_page=100`, { headers });
			if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
			data = await response.json();
		} catch (error) {
			logger.warn(`Could not fetch GitHub releases: ${error}`);
			return;
		}

		store.clear();
		for (const release of data.filter((item) => !item.draft && item.published_at)) {
			const body = release.body ?? "";
			store.set({
				id: release.tag_name,
				data: {
					version: release.tag_name.replace(/^v/, ""),
					date: new Date(release.published_at!),
					title: release.name && release.name !== release.tag_name ? release.name : undefined,
					prerelease: release.prerelease,
					url: release.html_url,
				},
				body,
				rendered: await renderMarkdown(body),
				digest: generateDigest(release),
			});
		}
		logger.info(`Loaded ${data.length} GitHub releases`);
	},
};

export const collections = { changelog, releases };
