import { animate, stagger } from "motion";

async function showApplicationSuccess(form: HTMLFormElement) {
	const stage = form.closest<HTMLElement>(".application-stage");
	const intro = stage?.querySelector<HTMLElement>(".application-intro");
	const success = stage?.querySelector<HTMLElement>(".application-success");
	if (!stage || !intro || !success) return;

	const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	stage.style.minHeight = `${stage.offsetHeight}px`;
	stage.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });

	await Promise.all([intro, form].map((element) => animate(element, {
		opacity: 0,
		y: -8,
		filter: "blur(6px)",
	}, {
		duration: reducedMotion ? 0 : 0.3,
		ease: [0.23, 1, 0.32, 1],
	}).finished));
	intro.hidden = true;
	form.hidden = true;
	success.hidden = false;

	animate(Array.from(success.children), {
		opacity: [0, 1],
		y: [14, 0],
		filter: ["blur(6px)", "blur(0px)"],
	}, {
		type: "spring",
		duration: reducedMotion ? 0 : 0.6,
		bounce: 0.1,
		delay: reducedMotion ? 0 : stagger(0.09, { startDelay: 0.05 }),
	});
}

function updateOtherBrowserField(form: HTMLFormElement, event: Event) {
	if (!(event.target instanceof HTMLInputElement) || event.target.name !== "browser") return;

	const reveal = form.querySelector<HTMLElement>("[data-other-reveal]");
	const input = reveal?.querySelector<HTMLInputElement>("input");
	const inner = reveal?.querySelector<HTMLElement>(".reveal-inner");
	if (!reveal || !input || !inner) return;

	const isOther = event.target.value === "Other";
	reveal.classList.toggle("is-open", isOther);
	inner.toggleAttribute("inert", !isOther);
	input.disabled = !isOther;
	input.required = isOther;
	if (isOther) input.focus({ preventScroll: true });
	else input.value = "";
}

async function submitApplication(form: HTMLFormElement) {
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
}

export function useAlphaApplication() {
	const form = document.querySelector<HTMLFormElement>("form.application");
	if (!form) return;

	form.addEventListener("change", (event) => updateOtherBrowserField(form, event));
	form.addEventListener("submit", (event) => {
		event.preventDefault();
		void submitApplication(form);
	});
}
