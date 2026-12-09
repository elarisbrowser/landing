import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { githubReleasesLoader } from "./content/loaders/githubReleases";

const changelog = defineCollection({
	loader: glob({ pattern: "**/*.md", base: "./src/content/changelog" }),
	schema: z.object({
		version: z.string(),
		date: z.coerce.date(),
		title: z.string().optional(),
		prerelease: z.boolean().default(false),
	}),
});

const releases = defineCollection({ loader: githubReleasesLoader });

export const collections = { changelog, releases };
