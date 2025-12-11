function traverse(
	element: string,
	directions: Map<string, string[]>,
	visited = new Set<string>(),
): number {
	if (element === "out") return 1;
	if (visited.has(element)) return 0; // prevent cycles

	visited.add(element);
	const result =
		directions
			.get(element)
			?.reduce(
				(sum, i) => sum + traverse(i, directions, new Set(visited)),
				0,
			) ?? 0;
	return result;
}
function traverse2(
	element: string,
	directions: Map<string, string[]>,
	requiredNodes: string[] = ["dac", "fft"],
	visited: Set<string> = new Set(),
	memo: Map<string, number> = new Map(),
): number {
	visited.add(element);

	// Create a cache key based on current element + which required nodes we've seen
	const requiredState = requiredNodes
		.map((n) => (visited.has(n) ? "1" : "0"))
		.join("");
	const cacheKey = `${element}:${requiredState}`;

	if (memo.has(cacheKey)) {
		return memo.get(cacheKey)!;
	}

	let result: number;

	if (element === "out") {
		result = requiredNodes.every((n) => visited.has(n)) ? 1 : 0;
	} else {
		result =
			directions.get(element)?.reduce((sum, i) => {
				if (visited.has(i)) return sum; // prevent cycles
				return (
					sum + traverse2(i, directions, requiredNodes, new Set(visited), memo)
				);
			}, 0) ?? 0;
	}

	memo.set(cacheKey, result);
	return result;
}
export function partOne(data: string[]): number {
	const directions = new Map<string, string[]>();
	let paths = 0;

	for (let i = 0; i < data.length; i++) {
		const [head, ...elements] = data[i].split(" ");
		directions.set(head.replace(":", ""), elements);
	}

	const start = directions.get("you") ?? [];

	for (let element of start) {
		paths += traverse(element, directions);
	}
	return paths;
}

export function partTwo(data: string[]): number {
	const directions = new Map<string, string[]>();

	for (let i = 0; i < data.length; i++) {
		const [head, ...elements] = data[i].split(" ");
		directions.set(head.replace(":", ""), elements);
	}

	console.log({ directions });

	const start = directions.get("svr") ?? [];

	const memo = new Map<string, number>();
	let paths = 0;

	for (let element of start) {
		paths += traverse2(element, directions, ["dac", "fft"], new Set(), memo);
	}
	return paths;
}
