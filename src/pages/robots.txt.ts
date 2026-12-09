import type { APIRoute } from "astro";
import { SITE_URL } from "../config/site";

export const GET: APIRoute = () => {
	const sitemapUrl = new URL("sitemap-index.xml", `${SITE_URL}/`).href;
	return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitemapUrl}\n`, {
		headers: { "Content-Type": "text/plain; charset=utf-8" },
	});
};
