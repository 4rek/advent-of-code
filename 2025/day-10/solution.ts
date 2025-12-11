/**
 * ╔═══════════════════════════════════════════════════════════════════════════════╗
 * ║     INDICATOR LIGHT MACHINE SOLVER - Complete Documented Solution             ║
 * ║     Understanding GF(2) Linear Algebra & Integer Linear Programming           ║
 * ╚═══════════════════════════════════════════════════════════════════════════════╝
 * 
 * This puzzle elegantly demonstrates how two superficially similar problems
 * require completely different mathematical frameworks to solve efficiently.
 * 
 * 
 * ┌─────────────────────────────────────────────────────────────────────────────┐
 * │  TABLE OF CONTENTS                                                          │
 * ├─────────────────────────────────────────────────────────────────────────────┤
 * │  1. Problem Overview                                                        │
 * │  2. Part 1: Deep Dive into GF(2) Linear Algebra                             │
 * │     2.1 What is GF(2)?                                                      │
 * │     2.2 Why XOR creates a linear system                                     │
 * │     2.3 The "Lights Out" connection                                         │
 * │     2.4 Our solution approach                                               │
 * │  3. Part 2: Deep Dive into Integer Linear Programming                       │
 * │     3.1 From toggles to increments: why everything changes                  │
 * │     3.2 Gaussian elimination and RREF                                       │
 * │     3.3 Free variables and the solution space                               │
 * │     3.4 The optimization: branch-and-bound with help potential              │
 * │  4. Resources for further learning                                          │
 * └─────────────────────────────────────────────────────────────────────────────┘
 * 
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 * 1. PROBLEM OVERVIEW
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * We have machines with buttons. Each button affects multiple lights/counters.
 * 
 * Input format: [.##.] (0,1) (2,3) {3,5,4,7}
 *   - [.##.] = target light pattern (. = off, # = on)
 *   - (0,1)  = button 0 affects lights/counters 0 and 1
 *   - {3,5,4,7} = target counter values
 * 
 * Part 1: Buttons TOGGLE lights (off→on, on→off). Find minimum presses.
 * Part 2: Buttons INCREMENT counters (+1). Find minimum presses.
 * 
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 * 2. PART 1: DEEP DIVE INTO GF(2) LINEAR ALGEBRA
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * ┌─────────────────────────────────────────────────────────────────────────────┐
 * │ 2.1 WHAT IS GF(2)?                                                          │
 * └─────────────────────────────────────────────────────────────────────────────┘
 * 
 * GF(2) is the "Galois Field with 2 elements" - the simplest possible field.
 * It contains only {0, 1} with arithmetic defined as:
 * 
 *   Addition (⊕):        Multiplication (⊗):
 *   0 ⊕ 0 = 0           0 ⊗ 0 = 0
 *   0 ⊕ 1 = 1           0 ⊗ 1 = 0
 *   1 ⊕ 0 = 1           1 ⊗ 0 = 0
 *   1 ⊕ 1 = 0  ← key!   1 ⊗ 1 = 1
 * 
 * Notice: Addition in GF(2) is exactly XOR! And 1 + 1 = 0 (not 2).
 * This is "clock arithmetic" with a clock that only has 0 and 1.
 * 
 * Why is this a "field"? Because it satisfies all field axioms:
 *   - Closure: operations stay within {0, 1}
 *   - Associativity, commutativity, distributivity
 *   - Identity elements: 0 for addition, 1 for multiplication
 *   - Inverses: each element is its own additive inverse (x ⊕ x = 0)
 * 
 * 
 * ┌─────────────────────────────────────────────────────────────────────────────┐
 * │ 2.2 WHY XOR CREATES A LINEAR SYSTEM                                         │
 * └─────────────────────────────────────────────────────────────────────────────┘
 * 
 * Consider a simple example with 3 lights and 2 buttons:
 *   - Button 0 toggles lights {0, 1}
 *   - Button 1 toggles lights {1, 2}
 *   - Target: light 0 ON, light 1 OFF, light 2 ON → [1, 0, 1]
 * 
 * Let x₀ = times we press button 0, x₁ = times we press button 1.
 * 
 * Light 0's final state: (x₀) mod 2        (only button 0 affects it)
 * Light 1's final state: (x₀ + x₁) mod 2   (both buttons affect it)  
 * Light 2's final state: (x₁) mod 2        (only button 1 affects it)
 * 
 * We need:
 *   x₀         ≡ 1 (mod 2)
 *   x₀ + x₁    ≡ 0 (mod 2)
 *   x₁         ≡ 1 (mod 2)
 * 
 * In matrix form over GF(2):
 * 
 *   ┌       ┐ ┌    ┐   ┌   ┐
 *   │ 1   0 │ │ x₀ │   │ 1 │
 *   │ 1   1 │ │ x₁ │ = │ 0 │   (all arithmetic mod 2)
 *   │ 0   1 │ └    ┘   │ 1 │
 *   └       ┘          └   ┘
 * 
 * This is a LINEAR SYSTEM Ax = b, just over GF(2) instead of real numbers!
 * 
 * CRUCIAL INSIGHT: Since x ⊕ x = 0, pressing a button twice cancels out.
 * Therefore, each button is effectively pressed 0 or 1 times.
 * We want the solution with minimum Hamming weight (fewest 1s).
 * 
 * 
 * ┌─────────────────────────────────────────────────────────────────────────────┐
 * │ 2.3 THE "LIGHTS OUT" CONNECTION                                             │
 * └─────────────────────────────────────────────────────────────────────────────┘
 * 
 * This is a generalization of the classic "Lights Out" puzzle (1995, Tiger).
 * In the original game, pressing a button toggles it AND its neighbors.
 * 
 * The mathematics of Lights Out was analyzed extensively:
 *   - Not all configurations are solvable (the solution space may be empty)
 *   - When solutions exist, they form an affine subspace of GF(2)ⁿ
 *   - Finding minimum-weight solutions is related to coding theory
 * 
 * For small instances (like ours with ~10 buttons), exhaustive search works.
 * For larger instances, Gaussian elimination over GF(2) is needed.
 * 
 * 
 * ┌─────────────────────────────────────────────────────────────────────────────┐
 * │ 2.4 OUR SOLUTION APPROACH                                                   │
 * └─────────────────────────────────────────────────────────────────────────────┘
 * 
 * We use exhaustive search ordered by number of button presses:
 * 
 *   for k = 0 to numButtons:
 *     for each k-subset of buttons:
 *       simulate pressing those buttons
 *       if result matches target: return k
 * 
 * Why this works efficiently:
 *   1. We find MINIMUM solutions (checking smaller subsets first)
 *   2. Most puzzles have small solutions (we return early)
 *   3. For n buttons, worst case is O(2ⁿ) but n ≈ 10 here
 * 
 * The simulation is simple XOR:
 *   state = [0, 0, 0, ...]
 *   for each pressed button:
 *     for each light it affects:
 *       state[light] ^= 1
 * 
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 * 3. PART 2: DEEP DIVE INTO INTEGER LINEAR PROGRAMMING
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * ┌─────────────────────────────────────────────────────────────────────────────┐
 * │ 3.1 FROM TOGGLES TO INCREMENTS: WHY EVERYTHING CHANGES                      │
 * └─────────────────────────────────────────────────────────────────────────────┘
 * 
 * Part 2 changes ONE word: buttons INCREMENT instead of toggle.
 * This completely changes the mathematical structure!
 * 
 * Part 1 (Toggle):                    Part 2 (Increment):
 * - Domain: {0, 1}                    - Domain: {0, 1, 2, 3, ...}
 * - Arithmetic: mod 2                 - Arithmetic: regular integers
 * - Press twice = cancel              - Press twice = add 2
 * - Finite search space               - Infinite search space!
 * 
 * Example: Button affects counter 0, target is 5.
 *   Part 1: Press 1 time (5 mod 2 = 1) ✓
 *   Part 2: Press 5 times (need exactly 5) ✓
 * 
 * The Part 2 problem is INTEGER LINEAR PROGRAMMING (ILP):
 *   Minimize: Σ xⱼ (total button presses)
 *   Subject to: Ax = b (counter constraints)
 *               x ≥ 0 (can't un-press buttons)
 *               x ∈ ℤ (integer presses only)
 * 
 * ILP is NP-hard in general! But our instances have special structure.
 * 
 * 
 * ┌─────────────────────────────────────────────────────────────────────────────┐
 * │ 3.2 GAUSSIAN ELIMINATION AND RREF                                           │
 * └─────────────────────────────────────────────────────────────────────────────┘
 * 
 * First, we solve the LINEAR part (ignoring integer constraints temporarily).
 * 
 * Gaussian elimination transforms Ax = b into Row Reduced Echelon Form (RREF):
 * 
 *   Original:                    RREF:
 *   ┌           | ┐              ┌           | ┐
 *   │ 1  2  1   │ 5│             │ 1  0  -1  │ 1│
 *   │ 2  4  0   │ 4│     →       │ 0  1   1  │ 2│
 *   │ 3  6  3   │15│             │ 0  0   0  │ 0│
 *   └           | ┘              └           | ┘
 * 
 * RREF properties:
 *   - Leading entry of each row is 1 (called a "pivot")
 *   - Each pivot is the ONLY non-zero in its column
 *   - Pivots move right as you go down
 *   - Zero rows are at bottom
 * 
 * Reading the solution from RREF:
 *   - Columns with pivots → "basic" (determined) variables
 *   - Columns without pivots → "free" variables (can be anything)
 * 
 * Above: columns 0,1 are basic; column 2 is free.
 *   x₀ = 1 + x₂     (from row 0: x₀ - x₂ = 1)
 *   x₁ = 2 - x₂     (from row 1: x₁ + x₂ = 2)
 *   x₂ = free
 * 
 * WHY RATIONAL ARITHMETIC?
 * 
 * During elimination, we divide by pivots. This can create fractions:
 *   Row: [2, 4, 6 | 10]  →  divide by 2  →  [1, 2, 3 | 5]
 * 
 * With floating-point, we might get [1, 1.9999999, 3 | 5] due to precision.
 * These tiny errors compound and can cause us to miss valid INTEGER solutions.
 * 
 * Rational arithmetic (fractions with integer num/denom) is EXACT:
 *   3/7 + 2/5 = 15/35 + 14/35 = 29/35  (no rounding ever!)
 * 
 * 
 * ┌─────────────────────────────────────────────────────────────────────────────┐
 * │ 3.3 FREE VARIABLES AND THE SOLUTION SPACE                                   │
 * └─────────────────────────────────────────────────────────────────────────────┘
 * 
 * After RREF, we have the parametric form:
 * 
 *   x_basic[i] = constant[i] - Σⱼ coefficient[i][j] × x_free[j]
 * 
 * This describes an INFINITE family of solutions (for any free variable values).
 * But we need:
 *   1. All variables ≥ 0 (can't press negative times)
 *   2. All variables are integers
 *   3. Total presses minimized
 * 
 * Example from RREF above:
 *   x₀ = 1 + x₂
 *   x₁ = 2 - x₂
 * 
 *   If x₂ = 0: x₀=1, x₁=2, total=3
 *   If x₂ = 1: x₀=2, x₁=1, total=4
 *   If x₂ = 2: x₀=3, x₁=0, total=5
 *   If x₂ = 3: x₀=4, x₁=-1 ← INVALID (negative)
 * 
 * So x₂ can only be 0, 1, or 2. The minimum is at x₂=0 with total=3.
 * 
 * THE SEARCH SPACE:
 * 
 * With k free variables, each ranging 0 to M, we have O(Mᵏ) combinations.
 * For our input: k ≤ 3, M ≈ 500, giving up to 125 million combinations.
 * 
 * This is where the optimization becomes crucial...
 * 
 * 
 * ┌─────────────────────────────────────────────────────────────────────────────┐
 * │ 3.4 THE OPTIMIZATION: BRANCH-AND-BOUND WITH HELP POTENTIAL                  │
 * └─────────────────────────────────────────────────────────────────────────────┘
 * 
 * NAIVE APPROACH (too slow):
 *   for x_free[0] = 0 to maxVal:
 *     for x_free[1] = 0 to maxVal:
 *       for x_free[2] = 0 to maxVal:
 *         compute basic vars, check validity, track minimum
 * 
 * KEY INSIGHT: We can compute BOUNDS on each free variable!
 * 
 * Consider: x_basic[i] = constant[i] - coef[i][0]×f₀ - coef[i][1]×f₁ - ...
 * 
 * We need x_basic[i] ≥ 0. The coefficients can be positive or negative:
 * 
 *   - Positive coef: increasing free var DECREASES basic var
 *   - Negative coef: increasing free var INCREASES basic var
 * 
 * THE "HELP POTENTIAL" CONCEPT:
 * 
 * When deciding bounds for free variable fⱼ, we ask:
 * "What's the MAXIMUM help that future variables (fⱼ₊₁, fⱼ₊₂, ...) can give?"
 * 
 * Future variables with NEGATIVE coefficients can INCREASE the basic var.
 * So: helpMax[i][j] = Σ (for k > j where coef[i][k] < 0) |coef[i][k]| × maxVal
 * 
 * COMPUTING TIGHT BOUNDS:
 * 
 * Upper bound for fⱼ (when coef[i][j] > 0):
 *   x_basic[i] = remaining[i] - coef[i][j]×fⱼ + (future help) ≥ 0
 *   fⱼ ≤ (remaining[i] + helpMax[i][j]) / coef[i][j]
 * 
 * Lower bound for fⱼ (when coef[i][j] < 0 and basic var is in trouble):
 *   If remaining[i] + helpMax[i][j] < 0, we NEED fⱼ to be large enough
 *   fⱼ ≥ |remaining[i] + helpMax[i][j]| / |coef[i][j]|
 * 
 * EXAMPLE:
 * 
 * Say we have: x_basic = 10 - 2f₀ + 3f₁
 * And f₁ can range 0-100, so helpMax = 3 × 100 = 300
 * 
 * Upper bound for f₀:
 *   10 - 2f₀ + 300 ≥ 0  →  f₀ ≤ 155
 * 
 * Without help potential, we'd compute f₀ ≤ 5, missing valid solutions!
 * 
 * BRANCH-AND-BOUND:
 * 
 * We search recursively, but PRUNE branches that can't beat our best:
 * 
 *   search(index, current_sum, remaining_values):
 *     if current_sum ≥ best: return  // Can't improve
 *     
 *     if index == num_free_vars:
 *       check if basic vars are valid non-negative integers
 *       update best if total < best
 *       return
 *     
 *     compute [lower, upper] bounds for free var at index
 *     for v = lower to upper:
 *       if current_sum + v ≥ best: break  // Prune rest
 *       update remaining values
 *       search(index + 1, current_sum + v, new_remaining)
 * 
 * This transforms O(500³) into typically O(100) or less!
 * 
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 * 4. RESOURCES FOR FURTHER LEARNING
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * GALOIS FIELDS & GF(2):
 *   - "Finite Fields" (Lidl & Niederreiter) - comprehensive textbook
 *   - https://en.wikipedia.org/wiki/GF(2) - good starting point
 *   - https://mathworld.wolfram.com/FiniteField.html - with examples
 * 
 * LIGHTS OUT PUZZLE:
 *   - "Turning Lights Out with Linear Algebra" - MAA paper by M. Anderson
 *     https://www.maa.org/sites/default/files/pdf/upload_library/22/Polya/Anderson.pdf
 *   - https://mathworld.wolfram.com/LightsOutPuzzle.html
 *   - https://www.jaapsch.net/puzzles/lights.htm - analysis and solutions
 * 
 * LINEAR ALGEBRA:
 *   - MIT 18.06 (Gilbert Strang) - best intro course
 *     https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/
 *   - 3Blue1Brown "Essence of Linear Algebra" - visual intuition
 *     https://www.3blue1brown.com/topics/linear-algebra
 *   - "Linear Algebra Done Right" (Axler) - more theoretical
 * 
 * GAUSSIAN ELIMINATION:
 *   - https://en.wikipedia.org/wiki/Gaussian_elimination
 *   - https://en.wikipedia.org/wiki/Row_echelon_form
 *   - https://matrixcalc.org/ - interactive visualizer
 * 
 * INTEGER LINEAR PROGRAMMING:
 *   - https://en.wikipedia.org/wiki/Integer_programming
 *   - https://en.wikipedia.org/wiki/Branch_and_bound
 *   - "Integer Programming" (Wolsey) - textbook
 * 
 * RATIONAL ARITHMETIC:
 *   - https://en.wikipedia.org/wiki/Rational_number#Arithmetic
 *   - GMP library (GNU Multiple Precision) for production use
 * 
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 * IMPLEMENTATION BELOW
 * ═══════════════════════════════════════════════════════════════════════════════
 */

// ─────────────────────────────────────────────────────────────────────────────
// Data Structures
// ─────────────────────────────────────────────────────────────────────────────

interface LightMachine { 
  numLights: number; 
  target: number[];      // 1 = on, 0 = off
  buttons: number[][];   // Each button's affected light indices
}

interface CounterMachine { 
  targets: number[];     // Target value for each counter
  buttons: number[][];   // Each button's affected counter indices
}

/** 
 * Rational number for exact arithmetic during Gaussian elimination.
 * Stores fraction in lowest terms (reduced by GCD).
 */
class Rational {
  readonly num: number;
  readonly den: number;
  
  constructor(num: number, den: number = 1) {
    if (den < 0) { num = -num; den = -den; }
    const g = Rational.gcd(Math.abs(num), den);
    this.num = num / g;
    this.den = den / g;
  }
  
  /** Euclidean algorithm for GCD - one of the oldest algorithms (~300 BCE) */
  private static gcd(a: number, b: number): number {
    while (b > 0) [a, b] = [b, a % b];
    return a;
  }
  
  add(o: Rational): Rational { 
    return new Rational(this.num * o.den + o.num * this.den, this.den * o.den); 
  }
  sub(o: Rational): Rational { 
    return new Rational(this.num * o.den - o.num * this.den, this.den * o.den); 
  }
  mul(o: Rational): Rational { 
    return new Rational(this.num * o.num, this.den * o.den); 
  }
  div(o: Rational): Rational { 
    return new Rational(this.num * o.den, this.den * o.num); 
  }
  isZero(): boolean { return this.num === 0; }
  toNumber(): number { return this.num / this.den; }
}

// ─────────────────────────────────────────────────────────────────────────────
// Parsing
// ─────────────────────────────────────────────────────────────────────────────

function parseLightMachine(line: string): LightMachine {
  const pattern = line.match(/\[([.#]+)\]/)![1];
  const buttons: number[][] = [];
  for (const m of line.matchAll(/\(([0-9,]+)\)/g)) {
    buttons.push(m[1].split(',').map(Number));
  }
  return { 
    numLights: pattern.length, 
    target: [...pattern].map(c => c === '#' ? 1 : 0), 
    buttons 
  };
}

function parseCounterMachine(line: string): CounterMachine {
  const targets = line.match(/\{([0-9,]+)\}/)![1].split(',').map(Number);
  const buttons: number[][] = [];
  for (const m of line.matchAll(/\(([0-9,]+)\)/g)) {
    buttons.push(m[1].split(',').map(Number));
  }
  return { targets, buttons };
}

// ─────────────────────────────────────────────────────────────────────────────
// Part 1: GF(2) Solution - Exhaustive Search
// ─────────────────────────────────────────────────────────────────────────────

/** 
 * Generate all k-combinations of [0, 1, ..., n-1].
 * Uses the "revolving door" algorithm for efficient iteration.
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
    if (i < 0) break;
    
    // Increment and reset subsequent indices
    indices[i]++;
    for (let j = i + 1; j < k; j++) indices[j] = indices[j - 1] + 1;
  }
}

/** 
 * Find minimum button presses for light toggle problem (Part 1).
 * 
 * Strategy: Try all subsets of buttons ordered by size.
 * First valid subset found is guaranteed to be minimum.
 */
function solveGF2(machine: LightMachine): number {
  const n = machine.buttons.length;
  
  for (let k = 0; k <= n; k++) {
    for (const combo of combinations(n, k)) {
      // Simulate pressing this combination of buttons
      const state = new Array(machine.numLights).fill(0);
      for (const btn of combo) {
        for (const light of machine.buttons[btn]) {
          state[light] ^= 1;  // XOR toggle
        }
      }
      
      // Check if we've achieved the target
      if (state.every((v, i) => v === machine.target[i])) {
        return k;
      }
    }
  }
  return -1;
}

// ─────────────────────────────────────────────────────────────────────────────
// Part 2: Integer Linear Programming Solution
// ─────────────────────────────────────────────────────────────────────────────

interface LinearSystem { 
  rank: number;              // Number of basic variables (pivot rows)
  constants: number[];       // Constant terms: x_basic[i] = constants[i] - ...
  coefficients: number[][];  // Coefficients of free variables in each basic var
  numFree: number;           // Number of free variables
}

/** 
 * Gaussian elimination to RREF using exact rational arithmetic.
 * 
 * Transforms the augmented matrix [A | b] into reduced row echelon form,
 * then extracts the parametric solution representation.
 */
function gaussianElimination(machine: CounterMachine): LinearSystem {
  const numRows = machine.targets.length;
  const numCols = machine.buttons.length;
  
  // Build augmented matrix [A | b] with rational entries
  const matrix: Rational[][] = [];
  for (let i = 0; i < numRows; i++) {
    const row: Rational[] = [];
    for (let j = 0; j < numCols; j++) {
      // A[i][j] = 1 if button j affects counter i, else 0
      row.push(new Rational(machine.buttons[j].includes(i) ? 1 : 0));
    }
    row.push(new Rational(machine.targets[i]));  // Augmented column
    matrix.push(row);
  }
  
  // Transform to RREF
  const pivotCols: number[] = [];
  let pivotRow = 0;
  
  for (let col = 0; col < numCols && pivotRow < numRows; col++) {
    // Find pivot (first non-zero entry in this column at or below current row)
    let pivot = -1;
    for (let row = pivotRow; row < numRows; row++) {
      if (!matrix[row][col].isZero()) { pivot = row; break; }
    }
    if (pivot < 0) continue;  // No pivot → free variable column
    
    // Swap pivot row into position
    [matrix[pivotRow], matrix[pivot]] = [matrix[pivot], matrix[pivotRow]];
    
    // Scale row so pivot = 1
    const scale = matrix[pivotRow][col];
    for (let j = col; j <= numCols; j++) {
      matrix[pivotRow][j] = matrix[pivotRow][j].div(scale);
    }
    
    // Eliminate this column in ALL other rows (RREF, not just REF)
    for (let row = 0; row < numRows; row++) {
      if (row !== pivotRow && !matrix[row][col].isZero()) {
        const factor = matrix[row][col];
        for (let j = col; j <= numCols; j++) {
          matrix[row][j] = matrix[row][j].sub(factor.mul(matrix[pivotRow][j]));
        }
      }
    }
    
    pivotCols.push(col);
    pivotRow++;
  }
  
  // Identify free variables (columns without pivots)
  const freeCols = Array.from({ length: numCols }, (_, i) => i)
    .filter(i => !pivotCols.includes(i));
  
  // Extract parametric solution:
  // x_basic[i] = constants[i] - Σ coefficients[i][j] × x_free[j]
  return { 
    rank: pivotCols.length,
    constants: pivotCols.map((_, i) => matrix[i][numCols].toNumber()),
    coefficients: pivotCols.map((_, i) => freeCols.map(f => matrix[i][f].toNumber())),
    numFree: freeCols.length
  };
}

/** 
 * Find minimum button presses for counter increment problem (Part 2).
 * 
 * Uses Gaussian elimination followed by optimized branch-and-bound search
 * with dynamic bounds based on "help potential" from future variables.
 */
function solveILP(machine: CounterMachine): number {
  const system = gaussianElimination(machine);
  
  // Special case: no free variables means unique solution
  if (system.numFree === 0) {
    let total = 0;
    for (let i = 0; i < system.rank; i++) {
      const rounded = Math.round(system.constants[i]);
      if (Math.abs(system.constants[i] - rounded) > 1e-9 || rounded < 0) {
        return -1;  // Not a valid non-negative integer solution
      }
      total += rounded;
    }
    return total;
  }
  
  // Maximum value any variable could reasonably take
  const maxValue = machine.targets.reduce((a, b) => a + b, 0);
  
  // OPTIMIZATION: Precompute "help potential" from future variables
  // helpMax[i][j] = maximum increase to basic var i possible from vars j+1 onward
  // (variables with negative coefficients can increase the basic variable)
  const helpMax: number[][] = [];
  for (let i = 0; i < system.rank; i++) {
    const row = new Array(system.numFree).fill(0);
    let cumulative = 0;
    // Scan backwards to accumulate help from future variables
    for (let j = system.numFree - 1; j >= 0; j--) {
      row[j] = cumulative;
      if (system.coefficients[i][j] < 0) {
        // Negative coef means increasing this var INCREASES basic var
        cumulative += (-system.coefficients[i][j]) * maxValue;
      }
    }
    helpMax.push(row);
  }
  
  let best = Infinity;
  
  /** Branch-and-bound search with dynamic bounds */
  const search = (index: number, sum: number, remaining: number[]): void => {
    // Prune: current sum already worse than best
    if (sum >= best) return;
    
    // Base case: all free variables assigned
    if (index === system.numFree) {
      let total = sum;
      for (let i = 0; i < system.rank; i++) {
        const rounded = Math.round(remaining[i]);
        if (Math.abs(remaining[i] - rounded) > 1e-9 || rounded < 0) {
          return;  // Invalid: not a non-negative integer
        }
        total += rounded;
      }
      if (total < best) best = total;
      return;
    }
    
    // Compute TIGHT upper bound using help potential
    let upper = maxValue;
    for (let i = 0; i < system.rank; i++) {
      const coef = system.coefficients[i][index];
      if (coef > 1e-12) {
        // remaining[i] - coef × v + (future help) ≥ 0
        // v ≤ (remaining[i] + futureHelp) / coef
        const bound = Math.floor((remaining[i] + helpMax[i][index]) / coef + 1e-9);
        if (bound < upper) upper = bound;
      }
    }
    
    // Compute TIGHT lower bound
    let lower = 0;
    for (let i = 0; i < system.rank; i++) {
      const coef = system.coefficients[i][index];
      const potential = remaining[i] + helpMax[i][index];
      if (coef < -1e-12 && potential < -1e-9) {
        // Basic var would be negative even with max future help
        // Need this variable to compensate
        const bound = Math.ceil(-potential / (-coef) - 1e-9);
        if (bound > lower) lower = bound;
      }
    }
    
    // Prune: no valid range
    if (lower > upper || upper < 0) return;
    lower = Math.max(0, lower);
    
    // Search valid values, pruning when sum exceeds best
    for (let v = lower; v <= upper && sum + v < best; v++) {
      // Update remaining values for basic variables
      const newRemaining = remaining.slice();
      for (let i = 0; i < system.rank; i++) {
        newRemaining[i] -= system.coefficients[i][index] * v;
      }
      search(index + 1, sum + v, newRemaining);
    }
  };
  
  search(0, 0, system.constants.slice());
  return best === Infinity ? -1 : best;
}

// ─────────────────────────────────────────────────────────────────────────────
// Exports
// ─────────────────────────────────────────────────────────────────────────────

export function partOne(input: string[]): number {
  return input
    .filter(line => line.trim())
    .reduce((sum, line) => sum + solveGF2(parseLightMachine(line)), 0);
}

export function partTwo(input: string[]): number {
  return input
    .filter(line => line.trim())
    .reduce((sum, line) => sum + solveILP(parseCounterMachine(line)), 0);
}