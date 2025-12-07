const sum = (nums: number[]) => nums.reduce((a, b) => a + b, 0);
const product = (nums: number[]) => nums.reduce((a, b) => a * b, 1);

function parseOperators(line: string): string[] {
  return line.trim().split(/\s+/);
}

function applyOperations(columns: number[][], operators: string[]): number {
  return columns.reduce((result, nums, i) => {
    const op = operators[i];
    if (op === "+") return result + sum(nums);
    if (op === "*") return result + product(nums);
    return result;
  }, 0);
}

export function partOne(data: string[]): number {
  const operators = parseOperators(data.at(-1)!);
  
  const columns: number[][] = [];
  for (const line of data.slice(0, -1)) {
    const nums = line.trim().split(/\s+/).map(Number);
    nums.forEach((n, i) => {
      columns[i] ??= [];
      columns[i].push(n);
    });
  }

  return applyOperations(columns, operators);
}

function findColumnSeparators(data: string[]): number[] {
  const separators: number[] = [];
  for (let i = 0; i < data[0].length; i++) {
    if (data.slice(0, 4).every(line => line[i] === " ")) {
      separators.push(i);
    }
  }
  return separators;
}

function splitByPositions(line: string, separators: number[]): string[] {
  const positions = [0, ...separators.map(s => s + 1)];
  const ends = [...separators, line.length];
  
  return positions.map((start, i) => 
    line.slice(start, ends[i]).replace(/ /g, "0")
  );
}

function transposeDigits(strings: string[]): number[] {
  const maxLen = Math.max(...strings.map(s => s.length));
  const result: number[] = [];
  
  for (let col = 0; col < maxLen; col++) {
    const digits = strings
      .map(s => s[col] ?? "0")
      .filter(d => d !== "0")
      .join("");
    result.push(Number(digits) || 0);
  }
  
  return result;
}

export function partTwo(data: string[]): number {
  const operators = parseOperators(data.at(-1)!);
  const separators = findColumnSeparators(data);

  const columns: string[][] = [];
  for (const line of data.slice(0, -1)) {
    const parts = splitByPositions(line, separators);
    parts.forEach((part, i) => {
      columns[i] ??= [];
      columns[i].push(part);
    });
  }

  const numericColumns = columns.map(transposeDigits);
  return applyOperations(numericColumns, operators);
}