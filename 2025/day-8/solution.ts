class UnionFind {
	private parent: Map<string, string> = new Map();
	private size: Map<string, number> = new Map();

	find(x: string): string {
		if (!this.parent.has(x)) {
			this.parent.set(x, x);
			this.size.set(x, 1);
		}
		if (this.parent.get(x) !== x) {
			this.parent.set(x, this.find(this.parent.get(x)!));
		}
		return this.parent.get(x)!;
	}

	union(x: string, y: string): boolean {
		const rootX = this.find(x);
		const rootY = this.find(y);
		if (rootX === rootY) return false;

		const [small, big] =
			this.size.get(rootX)! < this.size.get(rootY)!
				? [rootX, rootY]
				: [rootY, rootX];

		this.parent.set(small, big);
		this.size.set(big, this.size.get(big)! + this.size.get(small)!);
		return true;
	}

	getCircuitSizes(): number[] {
		const roots = new Set([...this.parent.keys()].map((n) => this.find(n)));
		return [...roots].map((r) => this.size.get(r)!);
	}
}

function getSortedPairs(data: string[]): [string, string][] {
	const pairs: { dist: number; pair: [string, string] }[] = [];

	for (let i = 0; i < data.length; i++) {
		for (let j = i + 1; j < data.length; j++) {
			const [x1, y1, z1] = data[i].split(",").map(Number);
			const [x2, y2, z2] = data[j].split(",").map(Number);
			const dist = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2 + (z2 - z1) ** 2);
			pairs.push({ dist, pair: [data[i], data[j]] });
		}
	}

	return pairs.sort((a, b) => a.dist - b.dist).map((p) => p.pair);
}

export function partOne(data: string[], maxAttempts: number): number {
	const pairs = getSortedPairs(data);
	const uf = new UnionFind();
	data.forEach((n) => uf.find(n));

	for (let i = 0; i < maxAttempts; i++) {
		uf.union(pairs[i][0], pairs[i][1]);
	}

	const sizes = uf.getCircuitSizes().sort((a, b) => b - a);
	return sizes[0] * sizes[1] * sizes[2];
}

export function partTwo(data: string[]): number {
	const pairs = getSortedPairs(data);
	const uf = new UnionFind();
	data.forEach((n) => uf.find(n));

	let circuitCount = data.length;
	let last: [string, string] = ["", ""];

	for (const [first, second] of pairs) {
		if (uf.union(first, second)) {
			circuitCount--;
			last = [first, second];
			if (circuitCount === 1) break;
		}
	}

	return parseInt(last[0].split(",")[0]) * parseInt(last[1].split(",")[0]);
}
