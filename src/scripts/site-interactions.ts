import { animate } from "motion";

const nav = document.querySelector<HTMLElement>(".site-header nav");
const navHighlight = document.querySelector<HTMLElement>(".gooey-highlight");
const navLinks = nav ? Array.from(nav.querySelectorAll<HTMLAnchorElement>("a")) : [];
let previousLink: HTMLAnchorElement | null = null;
let highlightVisible = false;

function moveHighlightTo(link: HTMLAnchorElement) {
	if (!nav || !navHighlight || previousLink === link) return;
	previousLink = link;

	const navBounds = nav.getBoundingClientRect();
	const linkBounds = link.getBoundingClientRect();
	const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	const left = linkBounds.left - navBounds.left - 10;
	const top = linkBounds.top - navBounds.top + (linkBounds.height - 40) / 2;
	const width = linkBounds.width + 20;

	if (!highlightVisible) {
		highlightVisible = true;
		navHighlight.style.left = `${left}px`;
		navHighlight.style.top = `${top}px`;
		navHighlight.style.width = `${width}px`;
		animate(navHighlight, { opacity: [0, 1], scale: [0.92, 1] }, {
			type: "spring",
			duration: reducedMotion ? 0 : 0.38,
			bounce: 0.2,
		});
		return;
	}

	animate(navHighlight, { left, top, width, opacity: 1, scale: [0.96, 1] }, {
		type: "spring",
		duration: reducedMotion ? 0 : 0.42,
		bounce: 0.1,
	});
}

navLinks.forEach((link) => {
	link.addEventListener("pointerenter", () => moveHighlightTo(link));
	link.addEventListener("focus", () => moveHighlightTo(link));
});

nav?.addEventListener("pointermove", (event) => {
	const nearestLink = navLinks.reduce<HTMLAnchorElement | null>((nearest, link) => {
		if (!nearest) return link;
		const bounds = link.getBoundingClientRect();
		const nearestBounds = nearest.getBoundingClientRect();
		const distance = Math.abs(event.clientX - (bounds.left + bounds.width / 2));
		const nearestDistance = Math.abs(event.clientX - (nearestBounds.left + nearestBounds.width / 2));
		return distance < nearestDistance ? link : nearest;
	}, null);

	if (nearestLink) moveHighlightTo(nearestLink);
});

function resetHighlight() {
	if (navHighlight) animate(navHighlight, { opacity: 0 }, { duration: 0.18 });
	highlightVisible = false;
	previousLink = null;
}

nav?.addEventListener("pointerleave", resetHighlight);
nav?.addEventListener("focusout", (event) => {
	if (event.relatedTarget instanceof Node && nav.contains(event.relatedTarget)) return;
	resetHighlight();
});

const form = document.querySelector<HTMLFormElement>("#waitlist");
const trigger = document.querySelector<HTMLButtonElement>("#waitlist-trigger");
const entry = document.querySelector<HTMLDivElement>("#waitlist-entry");
const email = document.querySelector<HTMLInputElement>("#waitlist-email");
const status = document.querySelector<HTMLDivElement>("#waitlist-status");

trigger?.addEventListener("click", () => {
	if (!form || !entry) return;

	const startWidth = form.offsetWidth;
	const targetWidth = Math.min(440, window.innerWidth - 48);
	const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	form.classList.add("is-expanded");
	trigger.hidden = true;
	entry.hidden = false;
	trigger.setAttribute("aria-expanded", "true");
	animate(form, { width: [startWidth, targetWidth], height: [48, 48], scale: [0.97, 1] }, {
		type: "spring",
		duration: reducedMotion ? 0 : 0.45,
		bounce: 0.18,
	});
	animate(entry, { opacity: [0, 1], filter: ["blur(8px)", "blur(0px)"] }, {
		type: "spring",
		duration: reducedMotion ? 0 : 0.38,
		bounce: 0.08,
	});
	requestAnimationFrame(() => email?.focus());
});

form?.addEventListener("submit", async (event) => {
	event.preventDefault();
	if (!form || !entry || !status || !email?.reportValidity()) return;

	const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	const duration = reducedMotion ? 0 : 0.18;
	await animate(entry, { opacity: 0, filter: "blur(8px)" }, {
	duration,
	easing: [0.23, 1, 0.32, 1],
	}).finished;
	entry.hidden = true;
	status.hidden = false;
	status.className = "waitlist-status is-loading";
	status.textContent = "Joining…";
	animate(form, {
		width: [form.offsetWidth, Math.min(280, window.innerWidth - 48)],
		height: [48, 44],
		backgroundColor: ["#ffffff", "#f8f8f6"],
	}, { type: "spring", duration: reducedMotion ? 0 : 0.45, bounce: 0.16 });
	animate(status, { opacity: [0, 1], filter: ["blur(8px)", "blur(0px)"] }, {
		type: "spring",
		duration: reducedMotion ? 0 : 0.38,
		bounce: 0.08,
	});

	await new Promise((resolve) => window.setTimeout(resolve, 800));
	await animate(status, { opacity: 0, filter: "blur(8px)" }, {
		duration,
		easing: [0.23, 1, 0.32, 1],
	}).finished;
	status.className = "waitlist-status is-failed";
	status.textContent = "Couldn’t join just yet. Email us at info@elarisbrowser.com.";
	animate(form, { width: [form.offsetWidth, Math.min(440, window.innerWidth - 48)], height: [44, 48] }, {
		type: "spring",
		duration: reducedMotion ? 0 : 0.48,
		bounce: 0.14,
	});
	animate(status, { opacity: [0, 1], filter: ["blur(8px)", "blur(0px)"] }, {
		type: "spring",
		duration: reducedMotion ? 0 : 0.38,
		bounce: 0.08,
	});
});
