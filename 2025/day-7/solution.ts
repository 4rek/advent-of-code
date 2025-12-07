export function partOne(data: string[]): number {
    let splits = 0;

    let positions = new Set<number>();
    positions.add(data[0].indexOf("S"));

    for (let i = 0; i < data.length - 1; i++) {
        let nextPositions = new Set<number>();
        
        for (let pos of positions) {
            if (data[i][pos] === "^") {
                splits += 1;
                nextPositions.add(pos - 1);
                nextPositions.add(pos + 1);
            } else {
                nextPositions.add(pos);
            }
        }
        
        positions = nextPositions;
    }

    return splits;
}

export function partTwo(data: string[]): number {
    let timelines = new Map<number, number>();
    timelines.set(data[0].indexOf("S"), 1);

    for (let i = 0; i < data.length - 1; i++) {
        let nextTimelines = new Map<number, number>();
        
        for (let [pos, count] of timelines) {
            if (data[i][pos] === "^") {
                // Left path
                nextTimelines.set(pos - 1, (nextTimelines.get(pos - 1) ?? 0) + count);
                // Right path
                nextTimelines.set(pos + 1, (nextTimelines.get(pos + 1) ?? 0) + count);
            } else {
                // Timelines pass through
                nextTimelines.set(pos, (nextTimelines.get(pos) ?? 0) + count);
            }
        }
        
        timelines = nextTimelines;
    }

    let total = 0;
    for (let count of timelines.values()) {
        total += count;
    }
    return total;
}
