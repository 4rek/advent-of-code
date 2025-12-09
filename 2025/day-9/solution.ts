type Point = [number, number];
type Bounds = { min: number; max: number };

function parsePoints(data: string[]): Point[] {
	return data.map((line) => {
		const [x, y] = line.split(",").map(Number);
		return [x, y];
	});
}

export function partOne(data: string[]): number {
	const points = parsePoints(data);
	const n = points.length;

	let max = 0;

	for (let i = 0; i < n; i++) {
		const [x1, y1] = points[i];
		for (let j = i + 1; j < n; j++) {
			const [x2, y2] = points[j];

			const area = (Math.abs(x2 - x1) + 1) * (Math.abs(y2 - y1) + 1);

			if (area > max) {
				max = area;
			}
		}
	}

	return max;
}

export function partTwo(data: string[]): number {
	const points = parsePoints(data);
	const n = points.length;

	// Build row bounds from boundary edges
	const rowBounds = new Map<number, Bounds>();

	const updateRowBounds = (x: number, y: number) => {
		const bounds = rowBounds.get(y);
		if (bounds) {
			if (x < bounds.min) bounds.min = x;
			if (x > bounds.max) bounds.max = x;
		} else {
			rowBounds.set(y, { min: x, max: x });
		}
	};

	for (let i = 0; i < n; i++) {
		const [x1, y1] = points[i];
		const [x2, y2] = points[(i + 1) % n];

		if (y1 === y2) {
			// Horizontal edge
			updateRowBounds(x1, y1);
			updateRowBounds(x2, y2);
		} else {
			// Vertical edge: update all rows in range
			const minY = Math.min(y1, y2);
			const maxY = Math.max(y1, y2);
			for (let y = minY; y <= maxY; y++) {
				updateRowBounds(x1, y);
			}
		}
	}

	// Build sorted rows and index
	const sortedRows = [...rowBounds.keys()].sort((a, b) => a - b);
	const rowIndex = new Map<number, number>();
	sortedRows.forEach((y, i) => rowIndex.set(y, i));

	// Build sparse table for O(1) range queries
	const numRows = sortedRows.length;
	const logN = Math.ceil(Math.log2(numRows + 1));

	const sparseMinRight: number[][] = Array.from(
		{ length: logN },
		() => new Array(numRows),
	);
	const sparseMaxLeft: number[][] = Array.from(
		{ length: logN },
		() => new Array(numRows),
	);

	for (let i = 0; i < numRows; i++) {
		const bounds = rowBounds.get(sortedRows[i])!;
		sparseMinRight[0][i] = bounds.max;
		sparseMaxLeft[0][i] = bounds.min;
	}

	for (let k = 1; k < logN; k++) {
		const span = 1 << k;
		const halfSpan = 1 << (k - 1);
		for (let i = 0; i + span <= numRows; i++) {
			sparseMinRight[k][i] = Math.min(
				sparseMinRight[k - 1][i],
				sparseMinRight[k - 1][i + halfSpan],
			);
			sparseMaxLeft[k][i] = Math.max(
				sparseMaxLeft[k - 1][i],
				sparseMaxLeft[k - 1][i + halfSpan],
			);
		}
	}

	const isRectangleValid = (
		minX: number,
		maxX: number,
		minY: number,
		maxY: number,
	): boolean => {
		const i1 = rowIndex.get(minY);
		const i2 = rowIndex.get(maxY);
		if (i1 === undefined || i2 === undefined) return false;

		// Verify all rows in range exist (no gaps)
		if (i2 - i1 !== maxY - minY) return false;

		const len = i2 - i1 + 1;
		const k = Math.floor(Math.log2(len));
		const span = 1 << k;

		const minRight = Math.min(
			sparseMinRight[k][i1],
			sparseMinRight[k][i2 - span + 1],
		);
		const maxLeft = Math.max(
			sparseMaxLeft[k][i1],
			sparseMaxLeft[k][i2 - span + 1],
		);

		return minX >= maxLeft && maxX <= minRight;
	};

	let max = 0;

	for (let i = 0; i < n; i++) {
		const [x1, y1] = points[i];
		for (let j = i + 1; j < n; j++) {
			const [x2, y2] = points[j];

			if (x1 === x2 || y1 === y2) continue;

			const minX = x1 < x2 ? x1 : x2;
			const maxX = x1 > x2 ? x1 : x2;
			const minY = y1 < y2 ? y1 : y2;
			const maxY = y1 > y2 ? y1 : y2;

			const potentialArea = (maxX - minX + 1) * (maxY - minY + 1);
			if (potentialArea <= max) continue;

			if (!isRectangleValid(minX, maxX, minY, maxY)) continue;

			max = potentialArea;
		}
	}

	return max;
}
