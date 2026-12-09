// Configure this public Formspark endpoint with PUBLIC_FORMSPARK_FORM_ID.
const formId = import.meta.env.PUBLIC_FORMSPARK_FORM_ID || "YOUR_FORM_ID";

export const alphaFormAction = `https://submit-form.com/${formId}`;
// Keep dry-run submissions confined to local development.
export const alphaFormDryRun = import.meta.env.DEV && import.meta.env.PUBLIC_FORM_DRY_RUN === "true";

export const browserOptions = [
	{ label: "Chrome", required: true },
	{ label: "Safari" },
	{ label: "Firefox" },
	{ label: "Arc" },
	{ label: "Edge" },
	{ label: "Brave" },
	{ label: "Other" },
];

export const systemOptions = [
	{ label: "macOS", required: true },
	{ label: "Windows" },
	{ label: "Linux" },
];
