/**
 * Indicator Light Machine Solver
 * 
 * This puzzle is fundamentally a problem in linear algebra over GF(2) - the binary field
 * where arithmetic is done modulo 2. In this field:
 *   - Addition is XOR (0+0=0, 0+1=1, 1+0=1, 1+1=0)
 *   - Multiplication is AND (0*0=0, 0*1=0, 1*0=0, 1*1=1)
 * 
 * Why does this apply? Each light is either on (1) or off (0), and pressing a button
 * toggles lights - which is exactly XOR. Pressing a button twice cancels out (1⊕1=0),
 * so we only care whether each button is pressed an odd or even number of times.
 * This means each button is effectively pressed 0 or 1 times in any optimal solution.
 * 
 * We're looking for the minimum-weight solution vector (fewest 1s = fewest button presses).
 */

/** Represents a single machine with its target light configuration and available buttons */
interface Machine {
  numLights: number;
  target: number[];      // Target state: 1 = on, 0 = off
  buttons: number[][];   // Each button lists which light indices it toggles
}

/**
 * Parses a single line of input into a Machine object.
 * 
 * Format: [.##.] (0,1) (2,3) {ignored}
 *   - Square brackets: target pattern (. = off, # = on)
 *   - Parentheses: button wiring (which lights each button toggles)
 *   - Curly braces: joltage requirements (ignored)
 */
function parseMachine(line: string): Machine {
  // Extract the indicator light pattern from square brackets
  const indicatorMatch = line.match(/\[([.#]+)\]/);
  if (!indicatorMatch) {
    throw new Error(`Invalid line format: ${line}`);
  }
  
  const pattern = indicatorMatch[1];
  const target = [...pattern].map(char => char === '#' ? 1 : 0);
  
  // Extract all button wirings from parentheses
  const buttons: number[][] = [];
  const buttonRegex = /\(([0-9,]+)\)/g;
  let match: RegExpExecArray | null;
  
  while ((match = buttonRegex.exec(line)) !== null) {
    const indices = match[1].split(',').map(Number);
    buttons.push(indices);
  }
  
  return {
    numLights: target.length,
    target,
    buttons
  };
}

/**
 * Simulates pressing a combination of buttons and returns the resulting light state.
 * 
 * Starting from all lights off, each pressed button XORs its connected lights.
 * This is equivalent to counting how many times each light is toggled (mod 2).
 */
function simulatePresses(machine: Machine, buttonIndices: number[]): number[] {
  const state = new Array(machine.numLights).fill(0);
  
  for (const btnIdx of buttonIndices) {
    for (const lightIdx of machine.buttons[btnIdx]) {
      state[lightIdx] ^= 1;  // Toggle: 0→1, 1→0
    }
  }
  
  return state;
}

/**
 * Checks if two light states are identical.
 */
function statesMatch(a: number[], b: number[]): boolean {
  return a.length === b.length && a.every((val, idx) => val === b[idx]);
}

/**
 * Generates all combinations of k elements from an array of indices [0, 1, ..., n-1].
 * 
 * Uses an iterative approach with a "sliding window" of indices.
 * For example, combinations(4, 2) yields: [0,1], [0,2], [0,3], [1,2], [1,3], [2,3]
 */
function* combinations(n: number, k: number): Generator<number[]> {
  if (k > n || k < 0) return;
  if (k === 0) {
    yield [];
    return;
  }
  
  // Initialize indices to [0, 1, 2, ..., k-1]
  const indices = Array.from({ length: k }, (_, i) => i);
  
  while (true) {
    yield [...indices];
    
    // Find the rightmost index that can be incremented
    let i = k - 1;
    while (i >= 0 && indices[i] === n - k + i) {
      i--;
    }
    
    // If no such index exists, we've generated all combinations
    if (i < 0) break;
    
    // Increment this index and reset all indices to its right
    indices[i]++;
    for (let j = i + 1; j < k; j++) {
      indices[j] = indices[j - 1] + 1;
    }
  }
}

/**
 * Finds the minimum number of button presses needed to achieve the target configuration.
 * 
 * Strategy: Since pressing a button twice cancels out, we only need to consider
 * pressing each button 0 or 1 times. We search for the smallest subset of buttons
 * that achieves the target, starting from size 0 and working up.
 * 
 * This is essentially finding the minimum-weight solution to Ax = b over GF(2),
 * where A is the button-to-light incidence matrix and b is the target state.
 * 
 * Time complexity: O(2^n) worst case, but we short-circuit on finding a solution,
 * and real-world instances often have solutions with few button presses.
 */
function findMinimumPresses(machine: Machine): number {
  const numButtons = machine.buttons.length;
  
  // Try progressively larger subsets of buttons
  for (let numPresses = 0; numPresses <= numButtons; numPresses++) {
    for (const buttonCombo of combinations(numButtons, numPresses)) {
      const resultState = simulatePresses(machine, buttonCombo);
      
      if (statesMatch(resultState, machine.target)) {
        return numPresses;
      }
    }
  }
  
  // No solution found (shouldn't happen for valid inputs)
  return -1;
}

/**
 * Main solver: parses all machines and sums up minimum presses.
 */
export function partOne(input: string[]): number {
  const lines = input.filter(line => line.trim());
  
  let totalPresses = 0;
  
  for (let i = 0; i < lines.length; i++) {
    const machine = parseMachine(lines[i]);
    const minPresses = findMinimumPresses(machine);
    
    console.log(`Machine ${i + 1}: ${minPresses} press${minPresses !== 1 ? 'es' : ''}`);
    totalPresses += minPresses;
  }
  
  return totalPresses;
}

export function partTwo(input: string[]): number {
	return 2;
}