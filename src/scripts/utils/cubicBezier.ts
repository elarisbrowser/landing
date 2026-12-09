/** Create a CSS-style cubic-bezier easing function that maps linear time to eased progress. */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
	const axis = (a: number, b: number, t: number) =>
		3 * a * (1 - t) ** 2 * t + 3 * b * (1 - t) * t ** 2 + t ** 3;

	return (x: number) => {
		let low = 0;
		let high = 1;

		for (let iteration = 0; iteration < 24; iteration++) {
			const midpoint = (low + high) / 2;
			if (axis(x1, x2, midpoint) < x) low = midpoint;
			else high = midpoint;
		}

		return axis(y1, y2, (low + high) / 2);
	};
}
