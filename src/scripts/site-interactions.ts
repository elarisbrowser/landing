import { animate, stagger } from "motion";

const root = document.documentElement;
const introIcon = document.querySelector<HTMLImageElement>(".brand-mark img");

// Keep the page's scrollbar visible while preventing user input from moving the page
// through the opening sequence. The gutter stays reserved when the page is short too.
const introScrollKeys = new Set([" ", "ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"]);
const introIsActive = () => root.classList.contains("intro-running") || root.classList.contains("intro-nav");
window.addEventListener("wheel", (event) => {
	if (introIsActive()) event.preventDefault();
}, { passive: false });
window.addEventListener("touchmove", (event) => {
	if (introIsActive()) event.preventDefault();
}, { passive: false });
window.addEventListener("keydown", (event) => {
	if (introIsActive() && introScrollKeys.has(event.key)) event.preventDefault();
});
window.addEventListener("scroll", () => {
	if (introIsActive() && window.scrollY !== 0) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
}, { passive: true });

const INTRO = {
	enterScale: 0.92, // scale the centred planet grows from
	enterMs: 500,
	holdMs: 300, // how long the planet rests in the centre before flying
	flightMs: 1300,
	easing: "cubic-bezier(0.23, 1, 0.32, 1)", // enter easing
	flightEasing: [0.55, 0, 0.15, 1] as const, // gentle lift-off, long settle
	arc: 0.32, // how far the path bows sideways, as a fraction of its length
	samples: 48, // keyframes along the curve so the path stays smooth
};

// Solves a CSS-style cubic-bezier for y given linear time x.
function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
	const axis = (a: number, b: number, t: number) => 3 * a * (1 - t) ** 2 * t + 3 * b * (1 - t) * t ** 2 + t ** 3;
	return (x: number) => {
		let lo = 0;
		let hi = 1;
		for (let i = 0; i < 24; i++) {
			const mid = (lo + hi) / 2;
			if (axis(x1, x2, mid) < x) lo = mid;
			else hi = mid;
		}
		return axis(y1, y2, (lo + hi) / 2);
	};
}

async function playIntro(icon: HTMLImageElement) {
	await icon.decode().catch(() => {});
	await document.fonts.ready;

	// The real icon sits at its final position; fly it in from the viewport centre and end on identity.
	const probe = Object.assign(document.createElement("div"), { style: "position:fixed;visibility:hidden;width:var(--intro-planet-size)" });
	document.body.append(probe);
	const startSize = probe.getBoundingClientRect().width;
	probe.remove();

	const rect = icon.getBoundingClientRect();
	const dx = window.innerWidth / 2 - (rect.left + rect.width / 2);
	const dy = window.innerHeight / 2 - (rect.top + rect.height / 2);
	const startScale = startSize / rect.width;
	const at = (x: number, y: number, scale: number) => `translate(${x}px, ${y}px) scale(${scale})`;

	// Appear in the centre, then rest there before the slingshot.
	const enter = icon.animate([
		{ transform: at(dx, dy, startScale * INTRO.enterScale), opacity: 0 },
		{ transform: at(dx, dy, startScale), opacity: 1 },
	], { duration: INTRO.enterMs, easing: INTRO.easing, fill: "forwards" });
	await enter.finished;
	await new Promise((resolve) => window.setTimeout(resolve, INTRO.holdMs));

	// Quadratic bezier from the centre to the dock; the control point bows off the straight line.
	const control = { x: dx / 2 + dy * INTRO.arc, y: dy / 2 - dx * INTRO.arc };
	const ease = cubicBezier(...INTRO.flightEasing);
	const path = Array.from({ length: INTRO.samples + 1 }, (_, i) => {
		const t = i / INTRO.samples;
		const p = ease(t);
		const q = 1 - p;
		return {
			transform: at(q * q * dx + 2 * q * p * control.x, q * q * dy + 2 * q * p * control.y, startScale + (1 - startScale) * p),
			opacity: 1,
			offset: t,
		};
	});
	const flight = icon.animate(path, { duration: INTRO.flightMs, easing: "linear", fill: "both" });
	await flight.finished;

	// Build the navbar around the icon, wait for it to finish, then reveal the page.
	root.classList.replace("intro-running", "intro-nav");
	flight.cancel();
	enter.cancel();
	const navAnimations = document.querySelector(".site-header")!.getAnimations({ subtree: true });
	await Promise.allSettled(navAnimations.map((a) => a.finished));
	root.classList.replace("intro-nav", "intro-complete");
}

if (root.classList.contains("intro-running")) {
	if (introIcon) playIntro(introIcon);
	else root.classList.remove("intro-running");
}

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

// Scroll-triggered reveals for below-the-fold content.
const revealObserver = new IntersectionObserver((entries) => {
	entries.forEach((item) => {
		if (!item.isIntersecting) return;
		item.target.classList.add("is-visible");
		revealObserver.unobserve(item.target);
	});
}, { rootMargin: "0px 0px -12% 0px" });

document.querySelectorAll("[data-reveal]").forEach((el) => revealObserver.observe(el));

// Hide the floating navbar while the footer is in view. On pages short enough that the footer is
// always visible (nothing to scroll), the navbar stays.
const siteHeader = document.querySelector<HTMLElement>(".site-header");
const siteFooter = document.querySelector(".site-footer");
if (siteHeader && siteFooter) {
	let footerVisible = false;
	const update = () => siteHeader.classList.toggle("is-hidden", footerVisible && window.scrollY > 0);
	new IntersectionObserver(([entry]) => {
		footerVisible = entry.isIntersecting;
		update();
	}).observe(siteFooter);
	window.addEventListener("scroll", update, { passive: true });
}

// Alpha application: posts to Formspark (the form's action), then crossfades to a confirmation.
// The stage keeps its height so the page below never moves.
const applicationForm = document.querySelector<HTMLFormElement>("form.application");

async function showApplicationSuccess(form: HTMLFormElement) {
	const stage = form.closest<HTMLElement>(".application-stage")!;
	const intro = stage.querySelector<HTMLElement>(".application-intro")!;
	const success = stage.querySelector<HTMLElement>(".application-success")!;
	const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

	stage.style.minHeight = `${stage.offsetHeight}px`;
	stage.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });

	await Promise.all([intro, form].map((el) => animate(el, { opacity: 0, y: -8, filter: "blur(6px)" }, {
		duration: reducedMotion ? 0 : 0.3,
		ease: [0.23, 1, 0.32, 1],
	}).finished));
	intro.hidden = true;
	form.hidden = true;
	success.hidden = false;

	animate(Array.from(success.children), { opacity: [0, 1], y: [14, 0], filter: ["blur(6px)", "blur(0px)"] }, {
		type: "spring",
		duration: reducedMotion ? 0 : 0.6,
		bounce: 0.1,
		delay: reducedMotion ? 0 : stagger(0.09, { startDelay: 0.05 }),
	});
}

// Choosing "Other" as the browser opens a required text field.
const otherReveal = applicationForm?.querySelector<HTMLElement>("[data-other-reveal]");
const otherInput = otherReveal?.querySelector<HTMLInputElement>("input");

applicationForm?.addEventListener("change", (event) => {
	const target = event.target as HTMLInputElement;
	if (target.name !== "browser" || !otherReveal || !otherInput) return;
	const isOther = target.value === "Other";
	otherReveal.classList.toggle("is-open", isOther);
	otherReveal.querySelector(".reveal-inner")!.toggleAttribute("inert", !isOther);
	otherInput.disabled = !isOther;
	otherInput.required = isOther;
	if (isOther) otherInput.focus({ preventScroll: true });
	else otherInput.value = "";
});

applicationForm?.addEventListener("submit", async (event) => {
	event.preventDefault();
	const form = applicationForm;
	const submit = form.querySelector<HTMLButtonElement>("[type=submit]");
	const label = submit?.querySelector("span");
	const error = form.querySelector<HTMLElement>(".form-error");
	if (!submit || !label || !error) return;

	submit.disabled = true;
	label.textContent = "Sending…";
	error.hidden = true;

	try {
		const payload = Object.fromEntries(new FormData(form));
		if (form.hasAttribute("data-dry-run")) {
			console.info("[dry run] Skipping Formspark. Payload:", payload);
			await new Promise((resolve) => window.setTimeout(resolve, 600));
		} else {
			const response = await fetch(form.action, {
				method: "POST",
				headers: { "Content-Type": "application/json", Accept: "application/json" },
				body: JSON.stringify(payload),
			});
			if (!response.ok) throw new Error(`Formspark responded ${response.status}`);
		}
	} catch {
		error.hidden = false;
		submit.disabled = false;
		label.textContent = "Submit application";
		return;
	}

	await showApplicationSuccess(form);
});
