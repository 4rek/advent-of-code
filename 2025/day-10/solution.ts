/**
 * ╔═══════════════════════════════════════════════════════════════════════════════╗
 * ║           INDICATOR LIGHT MACHINE SOLVER - Parts 1 & 2                        ║
 * ╚═══════════════════════════════════════════════════════════════════════════════╝
 * 
 * This puzzle beautifully demonstrates how two seemingly similar problems can require
 * completely different mathematical frameworks:
 * 
 *   Part 1: Toggle lights (XOR)  →  Linear algebra over GF(2) (finite field)
 *   Part 2: Increment counters   →  Integer Linear Programming over ℤ
 * 
 * ═══════════════════════════════════════════════════════════════════════════════════
 * PART 1: THE LIGHTS OUT PROBLEM (GF(2) Linear Algebra)
 * ═══════════════════════════════════════════════════════════════════════════════════
 * 
 * This is a variant of the classic "Lights Out" puzzle, which is fundamentally a 
 * problem in linear algebra over GF(2) - the Galois Field with two elements {0, 1}.
 * 
 * In GF(2):
 *   - Addition is XOR:  0+0=0, 0+1=1, 1+0=1, 1+1=0
 *   - Multiplication is AND: 0×0=0, 0×1=0, 1×0=0, 1×1=1
 * 
 * Why does this apply?
 *   - Each light is binary (on/off, represented as 1/0)
 *   - Pressing a button TOGGLES lights, which is exactly XOR
 *   - Pressing a button twice cancels out: x ⊕ x = 0
 *   - Therefore, each button is effectively pressed 0 or 1 times
 * 
 * The problem becomes: Find x ∈ {0,1}ⁿ that minimizes |x| (Hamming weight)
 * subject to Ax = b (mod 2), where A is the button-to-light incidence matrix.
 * 
 * RESOURCES FOR DEEPER LEARNING:
 *   - "Lights Out" puzzle mathematics: https://mathworld.wolfram.com/LightsOutPuzzle.html
 *   - Galois Fields (Finite Fields): https://en.wikipedia.org/wiki/Finite_field
 *   - GF(2) specifically: https://en.wikipedia.org/wiki/GF(2)
 *   - Linear algebra over finite fields: https://www.math.uwaterloo.ca/~hwolkowi/matrixcookbook.pdf
 * 
 * ═══════════════════════════════════════════════════════════════════════════════════
 * PART 2: INTEGER LINEAR PROGRAMMING
 * ═══════════════════════════════════════════════════════════════════════════════════
 * 
 * Now buttons INCREMENT counters instead of toggling, fundamentally changing the math:
 *   - Variables x_j = times button j is pressed (non-negative integers)
 *   - Constraints: Ax = b where A[i][j] = 1 if button j affects counter i
 *   - Objective: Minimize Σx_j (total presses)
 * 
 * This is Integer Linear Programming (ILP), which is NP-hard in general!
 * However, our specific structure allows efficient solving via:
 * 
 * 1. GAUSSIAN ELIMINATION: Transform Ax = b to Row Reduced Echelon Form (RREF)
 *    This identifies "basic" variables (determined) and "free" variables (can vary)
 * 
 * 2. PARAMETRIC SOLUTION: Express basic vars as functions of free vars:
 *    x_basic[i] = constant[i] - Σ coefficient[i][j] × x_free[j]
 * 
 * 3. SEARCH: Find non-negative integer values for free variables that minimize total
 * 
 * KEY INSIGHT: We use EXACT RATIONAL ARITHMETIC during elimination to avoid
 * floating-point errors that could cause us to miss valid integer solutions.
 * 
 * RESOURCES FOR DEEPER LEARNING:
 *   - Gaussian Elimination: https://en.wikipedia.org/wiki/Gaussian_elimination
 *   - RREF: https://en.wikipedia.org/wiki/Row_echelon_form#Reduced_row_echelon_form
 *   - Integer Linear Programming: https://en.wikipedia.org/wiki/Integer_programming
 *   - Rational Arithmetic: https://en.wikipedia.org/wiki/Rational_number#Arithmetic
 *   - MIT OCW Linear Algebra: https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/
 * 
 * ═══════════════════════════════════════════════════════════════════════════════════
 */

// ─────────────────────────────────────────────────────────────────────────────────
// SHARED DATA STRUCTURES
// ─────────────────────────────────────────────────────────────────────────────────

/** Machine representation for Part 1 (light toggles) */
interface LightMachine {
  numLights: number;
  target: number[];      // Target state: 1 = on, 0 = off
  buttons: number[][];   // Each button lists which light indices it toggles
}

/** Machine representation for Part 2 (counter increments) */
interface CounterMachine {
  targets: number[];      // Target joltage level for each counter
  buttons: number[][];    // Each button lists which counter indices it increments
}

/**
 * Rational number class for exact arithmetic during Gaussian elimination.
 * 
 * Why rationals instead of floats?
 * 
 * Consider: After several row operations, we might get 0.9999999999 instead of 1.
 * This tiny error could cause us to:
 *   - Miss that a variable should be exactly 1
 *   - Incorrectly conclude a system has no integer solution
 * 
 * Rational arithmetic maintains EXACT values throughout all operations.
 * 
 * LEARN MORE: https://en.wikipedia.org/wiki/Arbitrary-precision_arithmetic
 */
class Rational {
  readonly numerator: number;
  readonly denominator: number;
  
  constructor(numerator: number, denominator: number = 1) {
    if (denominator === 0) throw new Error("Division by zero");
    
    // Normalize: ensure positive denominator
    if (denominator < 0) {
      numerator = -numerator;
      denominator = -denominator;
    }
    
    // Reduce to lowest terms using GCD (Euclidean algorithm)
    const g = Rational.gcd(Math.abs(numerator), denominator);
    this.numerator = numerator / g;
    this.denominator = denominator / g;
  }
  
  /** Euclidean algorithm - one of the oldest algorithms known! (~300 BCE) */
  private static gcd(a: number, b: number): number {
    while (b > 0) [a, b] = [b, a % b];
    return a;
  }
  
  add(other: Rational): Rational {
    return new Rational(
      this.numerator * other.denominator + other.numerator * this.denominator,
      this.denominator * other.denominator
    );
  }
  
  subtract(other: Rational): Rational {
    return new Rational(
      this.numerator * other.denominator - other.numerator * this.denominator,
      this.denominator * other.denominator
    );
  }
  
  multiply(other: Rational): Rational {
    return new Rational(this.numerator * other.numerator, this.denominator * other.denominator);
  }
  
  divide(other: Rational): Rational {
    if (other.numerator === 0) throw new Error("Division by zero");
    return new Rational(this.numerator * other.denominator, this.denominator * other.numerator);
  }
  
  isZero(): boolean { return this.numerator === 0; }
  toNumber(): number { return this.numerator / this.denominator; }
  toString(): string { return this.denominator === 1 ? `${this.numerator}` : `${this.numerator}/${this.denominator}`; }
}

// ─────────────────────────────────────────────────────────────────────────────────
// PARSING
// ─────────────────────────────────────────────────────────────────────────────────

/**
 * Parses a machine description line for Part 1.
 * 
 * Format: [.##.] (0,1) (2,3) {ignored}
 *   - Square brackets: target pattern (. = off, # = on)
 *   - Parentheses: button wiring (which lights each button toggles)
 *   - Curly braces: joltage requirements (ignored in Part 1)
 */
function parseLightMachine(line: string): LightMachine {
  const indicatorMatch = line.match(/\[([.#]+)\]/);
  if (!indicatorMatch) throw new Error(`Invalid line format: ${line}`);
  
  const pattern = indicatorMatch[1];
  const target = [...pattern].map(char => char === '#' ? 1 : 0);
  
  const buttons: number[][] = [];
  const buttonRegex = /\(([0-9,]+)\)/g;
  let match: RegExpExecArray | null;
  while ((match = buttonRegex.exec(line)) !== null) {
    buttons.push(match[1].split(',').map(Number));
  }
  
  return { numLights: target.length, target, buttons };
}

/**
 * Parses a machine description line for Part 2.
 * 
 * Format: [ignored] (0,1) (2,3) {3,5,4,7}
 *   - Square brackets: indicator pattern (ignored in Part 2)
 *   - Parentheses: button wiring (which counters each button increments)
 *   - Curly braces: target joltage levels
 */
function parseCounterMachine(line: string): CounterMachine {
  const targetMatch = line.match(/\{([0-9,]+)\}/);
  if (!targetMatch) throw new Error(`Invalid format: ${line}`);
  const targets = targetMatch[1].split(',').map(Number);
  
  const buttons: number[][] = [];
  for (const match of line.matchAll(/\(([0-9,]+)\)/g)) {
    buttons.push(match[1].split(',').map(Number));
  }
  
  return { targets, buttons };
}

// ─────────────────────────────────────────────────────────────────────────────────
// PART 1: GF(2) SOLUTION (Lights Out)
// ─────────────────────────────────────────────────────────────────────────────────

/**
 * Simulates pressing a combination of buttons and returns the resulting light state.
 * 
 * Starting from all lights off, each pressed button XORs its connected lights.
 * This is equivalent to counting toggles modulo 2.
 */
function simulatePresses(machine: LightMachine, buttonIndices: number[]): number[] {
  const state = new Array(machine.numLights).fill(0);
  
  for (const btnIdx of buttonIndices) {
    for (const lightIdx of machine.buttons[btnIdx]) {
      state[lightIdx] ^= 1;  // XOR toggle: 0→1, 1→0
    }
  }
  
  return state;
}

/** Checks if two light states are identical */
function statesMatch(a: number[], b: number[]): boolean {
  return a.length === b.length && a.every((val, idx) => val === b[idx]);
}

/**
 * Generator for k-combinations of integers [0, 1, ..., n-1].
 * 
 * Uses the "revolving door" algorithm - elegant iterative approach.
 * 
 * Example: combinations(4, 2) yields [0,1], [0,2], [0,3], [1,2], [1,3], [2,3]
 * 
 * LEARN MORE: https://en.wikipedia.org/wiki/Combination#Enumerating_k-combinations
 */
function* combinations(n: number, k: number): Generator<number[]> {
  if (k > n || k < 0) return;
  if (k === 0) { yield []; return; }
  
  const indices = Array.from({ length: k }, (_, i) => i);
  
  while (true) {
    yield [...indices];
    
    // Find rightmost index that can be incremented
    let i = k - 1;
    while (i >= 0 && indices[i] === n - k + i) i--;
    
    if (i < 0) break;  // All combinations generated
    
    // Increment and reset subsequent indices
    indices[i]++;
    for (let j = i + 1; j < k; j++) indices[j] = indices[j - 1] + 1;
  }
}

/**
 * Finds minimum button presses for Part 1 (light toggles).
 * 
 * ALGORITHM: Exhaustive search with early termination
 * 
 * Since each button is pressed 0 or 1 times (pressing twice = no effect in GF(2)),
 * we search all 2^n subsets of buttons ordered by size. The first valid subset
 * found is guaranteed to be minimum.
 * 
 * TIME COMPLEXITY: O(2^n) worst case, but typically much faster due to early exit.
 * 
 * NOTE: For larger instances, Gaussian elimination over GF(2) would be more efficient,
 * but the exhaustive search is cleaner and sufficient for puzzle-sized inputs.
 */
function findMinimumPressesGF2(machine: LightMachine): number {
  const numButtons = machine.buttons.length;
  
  for (let numPresses = 0; numPresses <= numButtons; numPresses++) {
    for (const buttonCombo of combinations(numButtons, numPresses)) {
      if (statesMatch(simulatePresses(machine, buttonCombo), machine.target)) {
        return numPresses;
      }
    }
  }
  
  return -1;  // No solution (shouldn't happen for valid inputs)
}

// ─────────────────────────────────────────────────────────────────────────────────
// PART 2: INTEGER LINEAR PROGRAMMING SOLUTION
// ─────────────────────────────────────────────────────────────────────────────────

/** Result of Gaussian elimination - parametric form of solution */
interface LinearSystem {
  pivotColumns: number[];      // Columns with leading 1s (basic variables)
  freeColumns: number[];       // Columns without pivots (free variables)
  constants: number[];         // Constant term for each basic variable
  coefficients: number[][];    // coefficients[i][j] = coef of free var j in basic var i
}

/**
 * Performs Gaussian elimination to transform Ax = b into RREF.
 * 
 * ALGORITHM OVERVIEW:
 * 
 * 1. For each column (left to right):
 *    a. Find a row with non-zero entry (pivot)
 *    b. Swap that row to current position
 *    c. Scale row so pivot = 1
 *    d. Eliminate this column in ALL other rows (both above and below)
 * 
 * 2. Result is RREF where:
 *    - Each leading 1 is the only non-zero in its column
 *    - Leading 1s move right as you go down
 *    - Columns without leading 1s correspond to "free" variables
 * 
 * EXAMPLE:
 *   [1 2 1 | 5]      [1 0 -1 | 1]
 *   [2 4 0 | 4]  →   [0 0  1 | 2]   (RREF)
 *   [3 6 3 |15]      [0 0  0 | 0]
 * 
 *   Pivot columns: 0, 2 (basic vars x₀, x₂)
 *   Free column: 1 (free var x₁)
 *   Solution: x₀ = 1 + x₁, x₂ = 2, x₁ = anything
 * 
 * LEARN MORE: https://en.wikipedia.org/wiki/Row_echelon_form
 */
function gaussianElimination(machine: CounterMachine): LinearSystem {
  const { targets, buttons } = machine;
  const numCounters = targets.length;
  const numButtons = buttons.length;
  
  // Build augmented matrix [A | b] with rational entries
  const matrix: Rational[][] = [];
  for (let i = 0; i < numCounters; i++) {
    const row: Rational[] = [];
    for (let j = 0; j < numButtons; j++) {
      row.push(new Rational(buttons[j].includes(i) ? 1 : 0));
    }
    row.push(new Rational(targets[i]));
    matrix.push(row);
  }
  
  // Transform to RREF
  const pivotColumns: number[] = [];
  let pivotRow = 0;
  
  for (let col = 0; col < numButtons && pivotRow < numCounters; col++) {
    // Find pivot (first non-zero entry in this column at or below current row)
    let foundPivot = -1;
    for (let row = pivotRow; row < numCounters; row++) {
      if (!matrix[row][col].isZero()) { foundPivot = row; break; }
    }
    
    if (foundPivot === -1) continue;  // No pivot in this column → free variable
    
    // Swap rows
    [matrix[pivotRow], matrix[foundPivot]] = [matrix[foundPivot], matrix[pivotRow]];
    
    // Scale pivot row so leading entry = 1
    const scale = matrix[pivotRow][col];
    for (let j = col; j <= numButtons; j++) {
      matrix[pivotRow][j] = matrix[pivotRow][j].divide(scale);
    }
    
    // Eliminate this column in ALL other rows (this makes it RREF, not just REF)
    for (let row = 0; row < numCounters; row++) {
      if (row !== pivotRow && !matrix[row][col].isZero()) {
        const factor = matrix[row][col];
        for (let j = col; j <= numButtons; j++) {
          matrix[row][j] = matrix[row][j].subtract(factor.multiply(matrix[pivotRow][j]));
        }
      }
    }
    
    pivotColumns.push(col);
    pivotRow++;
  }
  
  // Identify free variables (non-pivot columns)
  const freeColumns = Array.from({ length: numButtons }, (_, i) => i)
    .filter(col => !pivotColumns.includes(col));
  
  // Extract parametric solution:
  // For each basic variable x_pivot[i]:
  //   x_pivot[i] = constants[i] - Σ coefficients[i][j] × x_free[j]
  const constants: number[] = [];
  const coefficients: number[][] = [];
  
  for (let i = 0; i < pivotColumns.length; i++) {
    constants.push(matrix[i][numButtons].toNumber());
    coefficients.push(freeColumns.map(freeCol => matrix[i][freeCol].toNumber()));
  }
  
  return { pivotColumns, freeColumns, constants, coefficients };
}

/**
 * Evaluates a candidate solution given free variable values.
 * 
 * Returns total button presses if valid (all variables are non-negative integers),
 * null otherwise.
 */
function evaluateSolution(system: LinearSystem, freeValues: number[]): number | null {
  let totalPresses = freeValues.reduce((sum, val) => sum + val, 0);
  
  for (let i = 0; i < system.pivotColumns.length; i++) {
    let value = system.constants[i];
    for (let j = 0; j < system.freeColumns.length; j++) {
      value -= system.coefficients[i][j] * freeValues[j];
    }
    
    const rounded = Math.round(value);
    if (Math.abs(value - rounded) > 1e-9 || rounded < 0) return null;
    
    totalPresses += rounded;
  }
  
  return totalPresses;
}

/**
 * Finds minimum button presses for Part 2 (counter increments).
 * 
 * ALGORITHM:
 * 1. Use Gaussian elimination to find the solution space
 * 2. Search over all valid combinations of free variable values
 * 3. For each combination, check if basic variables are non-negative integers
 * 4. Track the minimum total
 * 
 * PRUNING: We cut off search branches early when the partial sum of free
 * variables already exceeds our best known solution.
 */
function findMinimumPressesILP(machine: CounterMachine): number {
  const system = gaussianElimination(machine);
  
  // Unique solution case (no free variables)
  if (system.freeColumns.length === 0) {
    return evaluateSolution(system, []) ?? -1;
  }
  
  // Search bounds: no button needs to be pressed more than the sum of all targets
  const maxValue = machine.targets.reduce((sum, t) => sum + t, 0);
  let bestTotal = Infinity;
  
  /** Recursive search with pruning */
  function search(index: number, values: number[], currentSum: number): void {
    if (currentSum >= bestTotal) return;  // Prune: already worse than best
    
    if (index === system.freeColumns.length) {
      const total = evaluateSolution(system, values);
      if (total !== null && total < bestTotal) bestTotal = total;
      return;
    }
    
    for (let v = 0; v <= maxValue && currentSum + v < bestTotal; v++) {
      values.push(v);
      search(index + 1, values, currentSum + v);
      values.pop();
    }
  }
  
  search(0, [], 0);
  return bestTotal === Infinity ? -1 : bestTotal;
}

// ─────────────────────────────────────────────────────────────────────────────────
// MAIN SOLVERS
// ─────────────────────────────────────────────────────────────────────────────────

/**
 * Solves Part 1: Minimum button presses to configure indicator lights.
 * 
 * Each button TOGGLES lights (XOR operation in GF(2)).
 * Pressing a button twice cancels out, so we search for minimum-weight
 * binary solution vector.
 */
export function partOne(input: string[]): number {
  const lines = input.filter(line => line.trim());
  let totalPresses = 0;
  
  for (const line of lines) {
    const machine = parseLightMachine(line);
    totalPresses += findMinimumPressesGF2(machine);
  }
  
  return totalPresses;
}

/**
 * Solves Part 2: Minimum button presses to configure joltage counters.
 * 
 * Each button INCREMENTS counters (addition in ℤ).
 * We use Gaussian elimination + ILP search to find minimum total presses.
 */
export function partTwo(input: string[]): number {
  const lines = input.filter(line => line.trim());
  let totalPresses = 0;
  
  for (const line of lines) {
    const machine = parseCounterMachine(line);
    totalPresses += findMinimumPressesILP(machine);
  }
  
  return totalPresses;
}

// ─────────────────────────────────────────────────────────────────────────────────
// ADDITIONAL LEARNING RESOURCES
// ─────────────────────────────────────────────────────────────────────────────────
/**
 * BOOKS:
 *   - "Introduction to Linear Algebra" by Gilbert Strang
 *     https://math.mit.edu/~gs/linearalgebra/
 *   
 *   - "Concrete Mathematics" by Graham, Knuth, Patashnik
 *     (Excellent for discrete math foundations)
 * 
 * ONLINE COURSES:
 *   - MIT 18.06 Linear Algebra (Gilbert Strang)
 *     https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/
 *   
 *   - 3Blue1Brown "Essence of Linear Algebra" (visual intuition)
 *     https://www.3blue1brown.com/topics/linear-algebra
 * 
 * INTERACTIVE:
 *   - Lights Out puzzle analysis
 *     https://www.jaapsch.net/puzzles/lights.htm
 *   
 *   - Gaussian elimination visualizer
 *     https://matrixcalc.org/
 * 
 * PAPERS:
 *   - "Turning Lights Out with Linear Algebra" by Marlow Anderson
 *     https://www.maa.org/sites/default/files/pdf/upload_library/22/Polya/Anderson.pdf
 */
