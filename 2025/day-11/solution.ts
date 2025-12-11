type Directions = Map<string, string[]>;

interface TraverseOptions {
	requiredNodes?: string[];
	memo?: Map<string, number>;
}

function parseDirections(data: string[]): Directions {
	return new Map(
		data.map((line) => {
			const [head, ...elements] = line.split(/\s+/).filter(Boolean);
			return [head.replace(":", ""), elements];
		}),
	);
}

function traverse(
	element: string,
	directions: Directions,
	visited = new Set<string>(),
	options: TraverseOptions = {},
): number {
	const { requiredNodes, memo } = options;

	visited.add(element);

	// Memoization (only when requiredNodes specified)
	const cacheKey = requiredNodes
		? `${element}:${requiredNodes.map((n) => (visited.has(n) ? 1 : 0)).join("")}`
		: null;

	if (cacheKey && memo?.has(cacheKey)) {
		return memo.get(cacheKey)!;
	}

	let result: number;

	if (element === "out") {
		result =
			!requiredNodes || requiredNodes.every((n) => visited.has(n)) ? 1 : 0;
	} else {
		result =
			directions.get(element)?.reduce((sum, next) => {
				if (visited.has(next)) return sum;
				return sum + traverse(next, directions, new Set(visited), options);
			}, 0) ?? 0;
	}

	if (cacheKey && memo) {
		memo.set(cacheKey, result);
	}

	return result;
}

function countPaths(
	directions: Directions,
	start: string,
	options: TraverseOptions = {},
): number {
	return (
		directions
			.get(start)
			?.reduce(
				(sum, element) =>
					sum + traverse(element, directions, new Set(), options),
				0,
			) ?? 0
	);
}

export function partOne(data: string[]): number {
	const directions = parseDirections(data);
	return countPaths(directions, "you");
}

export function partTwo(data: string[]): number {
	const directions = parseDirections(data);
	return countPaths(directions, "svr", {
		requiredNodes: ["dac", "fft"],
		memo: new Map(),
	});
}
