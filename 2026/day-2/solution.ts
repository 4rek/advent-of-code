// The waypoints appear in a repeating pattern of six colors:
// red(r), orange(o), yellow(y), green(g), blue(b), and violet(v).
// The robot starts at a red waypoint.
// roygbv
//

const distances = {
  r: { o: 1, y: 2, g: 3, b: 4, v: 5, r: 6 },
  o: { y: 1, g: 2, b: 3, v: 4, r: 5, o: 6 },
  y: {g: 1, b: 2, v:3, r: 4, o: 5, y: 6},
  g: {b: 1, v: 2, r: 3, o: 4, y: 5, g: 6},
  b: {v: 1, r: 2, o: 3, y: 4, g: 5, b: 6},
  v: {r: 1, o: 2, y: 3, g: 4, b: 5, v: 6}
}

function calculateDistance(program: string): number {
  let cursor = "r" as keyof typeof distances;
  let sum = 0;

  for (const ch of program) {
    sum = sum + distances[cursor][ch as keyof typeof distances];
    cursor = ch as keyof typeof distances;
  }

  return sum;
}

function calculateLongestProgram(program: string): string {
  const count = {
    r: 0, o: 0, y: 0, g: 0, b: 0, v: 0
  }

  for (const ch of program) {
    count[ch as keyof typeof distances] += 1;
  }

  const newProgram = "r".repeat(count.r)
    + "v".repeat(count.v)
    + "b".repeat(count.b)
    + "g".repeat(count.g)
    + "y".repeat(count.y)
    + "o".repeat(count.o)

  return newProgram;
}

export function partOne(data: string[]): number {
  const program = data[0];
  return calculateDistance(program);
}

export function partTwo(data: string[]): number {
  const program = data[0];
  const newProgram = calculateLongestProgram(program)

  return calculateDistance(newProgram);
}
