/**
 * Hovering or focusing a footer tab "types" its path into the footer address bar.
 * Site-relative paths ("/about") extend the host; external URLs replace it.
 */
const TYPE_DELAY_MS = 22;

export function useFooterAddressBar() {
	const footer = document.querySelector<HTMLElement>(".site-footer");
	const pathEl = footer?.querySelector<HTMLElement>(".footer-address-path");
	const hostEl = footer?.querySelector<HTMLElement>(".footer-address-host");
	const tabs = footer?.querySelectorAll<HTMLElement>(".footer-tab");
	if (!footer || !pathEl || !hostEl || !tabs?.length) return;

	const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
	let timer = 0;

	const type = (text: string) => {
		window.clearInterval(timer);
		hostEl.hidden = text !== "" && !text.startsWith("/");
		if (reduceMotion.matches || !text) {
			pathEl.textContent = text;
			return;
		}
		let length = 0;
		pathEl.textContent = "";
		timer = window.setInterval(() => {
			pathEl.textContent = text.slice(0, ++length);
			if (length >= text.length) window.clearInterval(timer);
		}, TYPE_DELAY_MS);
	};

	for (const tab of tabs) {
		const show = () => type(tab.dataset.path ?? "");
		tab.addEventListener("pointerenter", show);
		tab.addEventListener("focus", show);
		tab.addEventListener("pointerleave", () => type(""));
		tab.addEventListener("blur", () => type(""));
	}
}
