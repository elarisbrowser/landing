export function useScrollReveals() {
	const elements = document.querySelectorAll<HTMLElement>("[data-reveal]");
	if (elements.length === 0) return;

	const observer = new IntersectionObserver((entries) => {
		entries.forEach((entry) => {
			if (!entry.isIntersecting) return;
			entry.target.classList.add("is-visible");
			observer.unobserve(entry.target);
		});
	}, { rootMargin: "0px 0px -12% 0px" });

	elements.forEach((element) => observer.observe(element));
}
