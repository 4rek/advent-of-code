export function partOne(data: string[]): number {
	const shapes = {
		0: [],
		1: [],
		2: [],
		3: [],
		4: [],
		5: [],
	}
	const rows = data.slice(30,Infinity);

	console.log({shapes})

	for (let row of rows) {
		const [dimensions, count] = row.split(": ");
		console.log({row, dimensions, count})
	}
	return 1;
}

export function partTwo(data: string[]): number {
	return 2;
}
