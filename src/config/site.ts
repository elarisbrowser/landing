export const GITHUB_REPO = "elarisbrowser/elaris";
export const GITHUB_URL = `https://github.com/${GITHUB_REPO}`;
export const RELEASES_URL = `${GITHUB_URL}/releases`;
export const CONTACT_EMAIL = "info@elarisbrowser.com";
export const SITE_URL = "https://www.elarisbrowser.com";
export const SITE_NAME = "Elaris Browser";
export const SITE_DESCRIPTION =
	"Elaris is an independent, open-source web browser built on Ladybird, a web engine written from scratch.";

export const SITE_LINKS = {
	home: "/",
	about: "/#about",
	alpha: "/alpha",
	changelog: "/changelog",
	downloads: "/downloads",
	privacy: "/privacy",
	github: GITHUB_URL,
	contact: `mailto:${CONTACT_EMAIL}`,
	social: "https://x.com/theo_slat",
} as const;

export const NAV_LINKS = [
	{ label: "About", href: SITE_LINKS.about },
	{ label: "Downloads", href: SITE_LINKS.downloads },
	{ label: "Changelog", href: SITE_LINKS.changelog },
	{ label: "GitHub", href: SITE_LINKS.github },
];

export const FOOTER_LINKS = [
	{ label: "About Elaris", href: SITE_LINKS.about },
	{ label: "Downloads", href: SITE_LINKS.downloads },
	{ label: "Alpha access", href: SITE_LINKS.alpha },
	{ label: "Release notes", href: SITE_LINKS.changelog },
	{ label: "GitHub", href: SITE_LINKS.github },
	{ label: "X", href: SITE_LINKS.social },
];

export const LEGAL_LINKS = [
	{ label: "Privacy policy", href: SITE_LINKS.privacy },
];
