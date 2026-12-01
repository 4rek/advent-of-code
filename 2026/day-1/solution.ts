function getResults(data: string[]): Map<number, number> {
  const result = new Map();
  for (let row of data) {
    const n = Number(row);
    result.set(n, (result.get(n) || 0) + 1)
  }

  return result;
}

export function partOne(data: string[]): number {
  const m = getResults(data)

  const results: [number, number][] = Array.from(m.entries()).sort((a, b) => b[1] - a[1]);
  return results[0][0] * results[1][0] * results[2][0]
}

export function partTwo(data: string[]): number {
  const m = getResults(data)

  const results: [number, number][] = Array.from(m.entries()).filter(a => !!a[0]).sort((a, b) => a[1] - b[1]);
  return results[0][0] * results[1][0] * results[2][0]
}
