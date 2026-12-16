const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");
const { describe, it } = require("node:test");
const { calculate, modulo, power, squareRoot } = require("../calculator");

const calculatorPath = path.join(__dirname, "..", "calculator.js");

describe("calculate", () => {
  it("adds numbers, including the example from the image", () => {
    assert.equal(calculate(2, "+", 3), 5);
    assert.equal(calculate(-2, "+", 3), 1);
  });

  it("subtracts numbers, including the example from the image", () => {
    assert.equal(calculate(10, "-", 4), 6);
    assert.equal(calculate(4, "-", 10), -6);
  });

  it("multiplies numbers, including the example from the image", () => {
    assert.equal(calculate(45, "*", 2), 90);
    assert.equal(calculate(-3, "*", 2), -6);
  });

  it("divides numbers, including the example from the image", () => {
    assert.equal(calculate(20, "/", 5), 4);
    assert.equal(calculate(7.5, "/", 2.5), 3);
  });

  it("calculates modulo, powers, and square roots", () => {
    assert.equal(modulo(10, 3), 1);
    assert.equal(calculate(10, "%", 3), 1);
    assert.equal(calculate(5, "%", 2), 1);
    assert.equal(power(2, 3), 8);
    assert.equal(calculate(2, "^", 3), 8);
    assert.equal(calculate(2, "**", 3), 8);
    assert.equal(squareRoot(9), 3);
    assert.equal(squareRoot(16), 4);
    assert.equal(squareRoot(0), 0);
  });

  it("returns zero when the result is zero", () => {
    assert.equal(calculate(0, "+", 0), 0);
    assert.equal(calculate(5, "-", 5), 0);
    assert.equal(calculate(0, "*", 5), 0);
  });

  it("rejects division by zero", () => {
    assert.throws(() => calculate(10, "/", 0), {
      message: "Cannot divide by zero.",
    });
    assert.throws(() => calculate(10, "/", -0), {
      message: "Cannot divide by zero.",
    });
  });

  it("rejects modulo by zero and square roots of negative numbers", () => {
    assert.throws(() => modulo(10, 0), {
      message: "Cannot modulo by zero.",
    });
    assert.throws(() => squareRoot(-1), {
      message: "Cannot calculate the square root of a negative number.",
    });
  });

  it("rejects unsupported operations", () => {
    assert.throws(() => calculate(2, "&", 3), {
      message: "Unsupported operation: &",
    });
  });
});

describe("calculator CLI", () => {
  function runCalculator(args) {
    return spawnSync(process.execPath, [calculatorPath, ...args], {
      encoding: "utf8",
    });
  }

  it("prints each requested calculation result", () => {
    const examples = [
      { args: ["2", "+", "3"], result: "5" },
      { args: ["10", "-", "4"], result: "6" },
      { args: ["45", "*", "2"], result: "90" },
      { args: ["20", "/", "5"], result: "4" },
      { args: ["10", "%", "3"], result: "1" },
      { args: ["5", "%", "2"], result: "1" },
      { args: ["2", "^", "3"], result: "8" },
      { args: ["2", "**", "3"], result: "8" },
      { args: ["sqrt", "9"], result: "3" },
      { args: ["sqrt", "16"], result: "4" },
    ];

    for (const example of examples) {
      const { status, stdout, stderr } = runCalculator(example.args);
      assert.equal(status, 0);
      assert.equal(stdout.trim(), example.result);
      assert.equal(stderr, "");
    }
  });

  it("reports usage when the argument count is incorrect", () => {
    const { status, stderr } = runCalculator(["2", "+"]);
    assert.notEqual(status, 0);
    assert.match(stderr, /^Usage:/);
  });

  it("rejects invalid and empty numeric inputs", () => {
    for (const args of [
      ["not-a-number", "+", "2"],
      ["Infinity", "+", "2"],
      ["", "+", "2"],
    ]) {
      const { status, stderr } = runCalculator(args);
      assert.notEqual(status, 0);
      assert.match(stderr, /Both operands must be valid finite numbers\./);
    }
  });

  it("reports unsupported operations and zero divisors", () => {
    const unsupported = runCalculator(["2", "&", "3"]);
    assert.notEqual(unsupported.status, 0);
    assert.match(unsupported.stderr, /Unsupported operation: &/);

    const divisionByZero = runCalculator(["2", "/", "0"]);
    assert.notEqual(divisionByZero.status, 0);
    assert.match(divisionByZero.stderr, /Cannot divide by zero\./);

    const moduloByZero = runCalculator(["2", "%", "0"]);
    assert.notEqual(moduloByZero.status, 0);
    assert.match(moduloByZero.stderr, /Cannot modulo by zero\./);

    const negativeSquareRoot = runCalculator(["sqrt", "-1"]);
    assert.notEqual(negativeSquareRoot.status, 0);
    assert.match(
      negativeSquareRoot.stderr,
      /Cannot calculate the square root of a negative number\./,
    );
  });
});
