import { DDUIXConstraint, DDUIXEnumConstraint, DDUIXRangeConstraint } from "../constraints";
import type { DDUIXDefinition } from "../definitions";
import { DDUIXValueType } from "../enums";
import { DDUIXDivisionByZeroError, DDUIXTypeError } from "../errors";
import type { DDUIXSource } from "../source";
import { DDUIXFloat, DDUIXInteger, DDUIXString, DDUIXValue } from "../value";
import { DDUIXExpression } from "./base";
import { DDUIXBinaryExpression } from "./binary";
import type { DDUIXExpressionEvaluationContext } from "./contexts";

export enum DDUIXArithmeticOperator {
  Add = "ADD",
  Subtract = "SUBTRACT",
  Multiply = "MULTIPLY",
  Divide = "DIVIDE",
}

export class DDUIXArithmeticExpression extends DDUIXBinaryExpression {
  constructor(
    public operator: DDUIXArithmeticOperator,
    left: DDUIXExpression,
    right: DDUIXExpression,
    source: DDUIXSource,
  ) {
    super(left, right, source);
  }

  evaluate(context: DDUIXExpressionEvaluationContext) {
    const left = this.left.evaluate(context);
    const right = this.right.evaluate(context);

    const isInteger = this.operator !== DDUIXArithmeticOperator.Divide && allInteger(left, right);

    const leftIsNumber = DDUIXValue.isNumeric(left);
    const rightIsNumber = DDUIXValue.isNumeric(right);

    switch (this.operator) {
      case DDUIXArithmeticOperator.Add:
        if (leftIsNumber && rightIsNumber) {
          return createNumericValue(left.value + right.value, isInteger, this.source);
        }

        if (left instanceof DDUIXString && rightIsNumber) {
          return new DDUIXString(left.value + right.toString(), this.source);
        }

        if (leftIsNumber && right instanceof DDUIXString) {
          return new DDUIXString(left.toString() + right.value, this.source);
        }

        if (left instanceof DDUIXString && right instanceof DDUIXString) {
          return new DDUIXString(left.value + right.value, this.source);
        }

        break;
      case DDUIXArithmeticOperator.Subtract:
        if (leftIsNumber && rightIsNumber) {
          return createNumericValue(left.value - right.value, isInteger, this.source);
        }

        break;
      case DDUIXArithmeticOperator.Multiply:
        if (leftIsNumber && rightIsNumber) {
          return createNumericValue(left.value * right.value, isInteger, this.source);
        }

        break;
      case DDUIXArithmeticOperator.Divide:
        if (leftIsNumber && rightIsNumber) {
          if (right.value === 0) {
            throw new DDUIXDivisionByZeroError("Attempted to divide by zero", right.source);
          }

          return createNumericValue(left.value / right.value, isInteger, this.source);
        }

        break;
    }

    throw new DDUIXTypeError("Unsupported arithmetic operation", this.source);
  }

  getPossibleResults(definition: DDUIXDefinition) {
    const leftResults = this.left.getPossibleResults(definition);
    const rightResults = this.right.getPossibleResults(definition);

    const results: (DDUIXValue | DDUIXConstraint)[] = [];

    for (const leftResult of leftResults) {
      for (const rightResult of rightResults) {
        const result = this.getResultForCombination(leftResult, rightResult);
        if (result) results.push(result);
      }
    }

    return results;
  }

  private getResultForCombination(
    left: DDUIXValue | DDUIXConstraint,
    right: DDUIXValue | DDUIXConstraint,
  ) {
    const isInteger = this.operator !== DDUIXArithmeticOperator.Divide && allInteger(left, right);

    const leftIsNumericValue = DDUIXValue.isNumeric(left);
    const leftIsNumericConstraint = DDUIXConstraint.isNumeric(left);

    const rightIsNumericValue = DDUIXValue.isNumeric(right);
    const rightIsNumericConstraint = DDUIXConstraint.isNumeric(right);

    const leftIsStringValue = left instanceof DDUIXString;
    const leftIsStringConstraint =
      left instanceof DDUIXConstraint && left.type === DDUIXValueType.String;

    const rightIsStringValue = right instanceof DDUIXString;
    const rightIsStringConstraint =
      right instanceof DDUIXConstraint && right.type === DDUIXValueType.String;

    switch (this.operator) {
      //#region Add Results
      case DDUIXArithmeticOperator.Add:
        if (
          (leftIsNumericValue || leftIsNumericConstraint) &&
          (rightIsNumericValue || rightIsNumericConstraint)
        ) {
          // number + number
          if (leftIsNumericValue && rightIsNumericValue) {
            return createNumericValue(left.value + right.value, isInteger, this.source);
          }

          // {number} + number
          if (leftIsNumericConstraint && rightIsNumericValue) {
            if (left instanceof DDUIXRangeConstraint) {
              return offsetRangeConstraint(left, right.value, this.source);
            }

            return createNumericConstraint(isInteger, this.source);
          }

          // number + {number}
          if (leftIsNumericValue && rightIsNumericConstraint) {
            if (right instanceof DDUIXRangeConstraint) {
              return offsetRangeConstraint(right, left.value, this.source);
            }

            return createNumericConstraint(isInteger, this.source);
          }

          // {number} + {number}
          if (leftIsNumericConstraint && rightIsNumericConstraint) {
            if (left instanceof DDUIXRangeConstraint && right instanceof DDUIXRangeConstraint) {
              return addRangeConstraints(left, right, this.source);
            }

            return createNumericConstraint(isInteger, this.source);
          }
        }

        if (left.type === DDUIXValueType.String && right.type === DDUIXValueType.String) {
          // string + string
          if (leftIsStringValue && rightIsStringValue) {
            return new DDUIXString(left.value + right.value, this.source);
          }

          // {string} + string
          if (leftIsStringConstraint && rightIsStringValue) {
            if (left instanceof DDUIXEnumConstraint) {
              return new DDUIXEnumConstraint(
                left.values.map(v => new DDUIXString(v.value + right.value, this.source)),
                this.source,
              );
            }

            return new DDUIXConstraint(DDUIXValueType.String, this.source);
          }

          // {string} + string
          if (leftIsStringValue && rightIsStringValue) {
            if (left instanceof DDUIXEnumConstraint) {
              return new DDUIXEnumConstraint(
                left.values.map(v => new DDUIXString(v.value + right.value, this.source)),
                this.source,
              );
            }

            return new DDUIXConstraint(DDUIXValueType.String, this.source);
          }

          // string + {string}
          if (leftIsStringValue && rightIsStringConstraint) {
            if (right instanceof DDUIXEnumConstraint) {
              return new DDUIXEnumConstraint(
                right.values.map(v => new DDUIXString(left.value + v.value, this.source)),
                this.source,
              );
            }

            return new DDUIXConstraint(DDUIXValueType.String, this.source);
          }

          // {string} + {string}
          if (rightIsStringConstraint) {
            return new DDUIXConstraint(DDUIXValueType.String, this.source);
          }
        }

        if (
          (leftIsNumericValue || leftIsNumericConstraint) &&
          right.type === DDUIXValueType.String
        ) {
          // number + string
          if (leftIsNumericValue && rightIsStringValue) {
            return new DDUIXString(left.toString() + right.value, this.source);
          }

          // number + {string}
          if (leftIsNumericValue && rightIsStringConstraint) {
            if (right instanceof DDUIXEnumConstraint) {
              return new DDUIXEnumConstraint(
                right.values.map(v => new DDUIXString(right.toString() + v.value, this.source)),
                this.source,
              );
            }

            return new DDUIXConstraint(DDUIXValueType.String, this.source);
          }

          // {number} + string
          // {number} + {string}
          return new DDUIXConstraint(DDUIXValueType.String, this.source);
        }

        if (
          left.type === DDUIXValueType.String &&
          (rightIsNumericValue || rightIsNumericConstraint)
        ) {
          // string + number
          if (leftIsStringValue && rightIsNumericValue) {
            return new DDUIXString(left.value + right.toString(), this.source);
          }

          // {string} + number
          if (leftIsStringConstraint && rightIsNumericValue) {
            if (left instanceof DDUIXEnumConstraint) {
              return new DDUIXEnumConstraint(
                left.values.map(v => new DDUIXString(v.value + right.toString(), this.source)),
                this.source,
              );
            }

            return new DDUIXConstraint(DDUIXValueType.String, this.source);
          }

          // string + {number}
          // {string} + {number}
          return new DDUIXConstraint(DDUIXValueType.String, this.source);
        }

        break;
      //#endregion
      //#region Subtract Results
      case DDUIXArithmeticOperator.Subtract:
        // number - number
        if (leftIsNumericValue && rightIsNumericValue) {
          return createNumericValue(left.value - right.value, isInteger, this.source);
        }

        // {number} - number
        if (leftIsNumericConstraint && rightIsNumericValue) {
          if (left instanceof DDUIXRangeConstraint) {
            return offsetRangeConstraint(left, -right.value, this.source);
          }

          return createNumericConstraint(isInteger, this.source);
        }

        // number - {number}
        if (leftIsNumericValue && rightIsNumericConstraint) {
          if (right instanceof DDUIXRangeConstraint) {
            return subtractRangeFromLiteral(left, right, this.source);
          }

          return createNumericConstraint(isInteger, this.source);
        }

        // {number} - {number}
        if (leftIsNumericConstraint && rightIsNumericConstraint) {
          if (left instanceof DDUIXRangeConstraint && right instanceof DDUIXRangeConstraint) {
            return subtractRangeConstraints(left, right, this.source);
          }

          return createNumericConstraint(isInteger, this.source);
        }

        break;
      //#endregion
      //#region Multiply Results
      case DDUIXArithmeticOperator.Multiply:
        // number * number
        if (leftIsNumericValue && rightIsNumericValue) {
          return createNumericValue(left.value * right.value, isInteger, this.source);
        }

        // {number} * number
        if (leftIsNumericConstraint && rightIsNumericValue) {
          if (left instanceof DDUIXRangeConstraint) {
            return multipliedRangeConstraint(left, right, this.source);
          }

          return createNumericConstraint(isInteger, this.source);
        }

        // number * {number}
        if (leftIsNumericValue && rightIsNumericConstraint) {
          if (right instanceof DDUIXRangeConstraint) {
            return multipliedRangeConstraint(right, left, this.source);
          }

          return createNumericConstraint(isInteger, this.source);
        }

        // {number} * {number}
        if (leftIsNumericConstraint && rightIsNumericConstraint) {
          if (left instanceof DDUIXRangeConstraint && right instanceof DDUIXRangeConstraint) {
            return multipliedRangeConstraints(left, right, this.source);
          }

          return createNumericConstraint(isInteger, this.source);
        }

        break;
      //#endregion
      //#region Divide Results
      case DDUIXArithmeticOperator.Divide:
        if (rightIsNumericValue && right.value === 0) return;

        // number / number
        if (leftIsNumericValue && rightIsNumericValue) {
          return createNumericValue(left.value / right.value, isInteger, this.source);
        }

        // {number} / number
        if (leftIsNumericConstraint && rightIsNumericValue) {
          if (left instanceof DDUIXRangeConstraint) {
            return multipliedRangeConstraint(
              left,
              new DDUIXFloat(1 / right.value, this.source),
              this.source,
            );
          }

          return createNumericConstraint(isInteger, this.source);
        }

        // number / {number}
        if (leftIsNumericValue && rightIsNumericConstraint) {
          if (right instanceof DDUIXRangeConstraint) {
            return multipliedRangeConstraint(
              right,
              new DDUIXFloat(1 / left.value, this.source),
              this.source,
            );
          }

          return createNumericConstraint(isInteger, this.source);
        }

        // {number} / {number}
        if (leftIsNumericConstraint && rightIsNumericConstraint) {
          if (left instanceof DDUIXRangeConstraint && right instanceof DDUIXRangeConstraint) {
            const min = right.min?.value ?? -Infinity;
            const max = right.max?.value ?? Infinity;

            if (min > 0 || max < 0) {
              return dividedRangeConstraints(left, right, this.source);
            }
          }

          return createNumericConstraint(isInteger, this.source);
        }

        break;
      //#endregion
    }
  }
}

//#region Utilities

function allInteger(...values: (DDUIXValue | DDUIXConstraint)[]) {
  return values.every(v => v.type === DDUIXValueType.Integer);
}

function createNumericValue(value: number, isInteger: boolean, source: DDUIXSource) {
  if (isInteger) return new DDUIXInteger(value, source);
  return new DDUIXFloat(value, source);
}

function createNumericConstraint(isInteger: boolean, source: DDUIXSource) {
  return new DDUIXConstraint(isInteger ? DDUIXValueType.Integer : DDUIXValueType.Float, source);
}

function multipliedRangeConstraint(
  constraint: DDUIXRangeConstraint,
  multiplier: DDUIXFloat | DDUIXInteger,
  source: DDUIXSource,
) {
  const isInteger = allInteger(constraint, multiplier);

  let minValue = constraint.min?.value ?? null;
  let maxValue = constraint.max?.value ?? null;

  if (minValue !== null) minValue *= multiplier.value;
  if (maxValue !== null) maxValue *= multiplier.value;

  const min =
    minValue === null
      ? null
      : isInteger
        ? new DDUIXInteger(minValue, source)
        : new DDUIXFloat(minValue, source);

  const max =
    maxValue === null
      ? null
      : isInteger
        ? new DDUIXInteger(maxValue, source)
        : new DDUIXFloat(maxValue, source);

  return new DDUIXRangeConstraint(
    isInteger ? DDUIXValueType.Integer : DDUIXValueType.Float,
    min,
    max,
    source,
  );
}

function multipliedRangeConstraints(
  constraintA: DDUIXRangeConstraint,
  constraintB: DDUIXRangeConstraint,
  source: DDUIXSource,
) {
  const isInteger = allInteger(constraintA, constraintB);

  const aMin = constraintA.min?.value ?? -Infinity;
  const aMax = constraintA.max?.value ?? Infinity;
  const bMin = constraintB.min?.value ?? -Infinity;
  const bMax = constraintB.max?.value ?? Infinity;

  const products = [aMin * bMin, aMin * bMax, aMax * bMin, aMax * bMax];

  const minValue = Math.min(...products);
  const maxValue = Math.max(...products);

  const min = Number.isFinite(minValue)
    ? isInteger
      ? new DDUIXInteger(minValue, source)
      : new DDUIXFloat(minValue, source)
    : null;

  const max = Number.isFinite(maxValue)
    ? isInteger
      ? new DDUIXInteger(maxValue, source)
      : new DDUIXFloat(maxValue, source)
    : null;

  return new DDUIXRangeConstraint(
    isInteger ? DDUIXValueType.Integer : DDUIXValueType.Float,
    min,
    max,
    source,
  );
}

function dividedRangeConstraints(
  constraintA: DDUIXRangeConstraint,
  constraintB: DDUIXRangeConstraint,
  source: DDUIXSource,
) {
  const aMin = constraintA.min?.value ?? -Infinity;
  const aMax = constraintA.max?.value ?? Infinity;
  const bMin = constraintB.min?.value ?? -Infinity;
  const bMax = constraintB.max?.value ?? Infinity;

  const products = [aMin / bMin, aMin / bMax, aMax / bMin, aMax / bMax];

  const minValue = Math.min(...products);
  const maxValue = Math.max(...products);

  const min = Number.isFinite(minValue) ? new DDUIXFloat(minValue, source) : null;
  const max = Number.isFinite(maxValue) ? new DDUIXFloat(maxValue, source) : null;

  return new DDUIXRangeConstraint(DDUIXValueType.Float, min, max, source);
}

function addRangeConstraints(
  a: DDUIXRangeConstraint,
  b: DDUIXRangeConstraint,
  source: DDUIXSource,
) {
  const isInteger = allInteger(a, b);

  const min =
    a.min && b.min ? createNumericValue(a.min.value + b.min.value, isInteger, source) : null;

  const max =
    a.max && b.max ? createNumericValue(a.max.value + b.max.value, isInteger, source) : null;

  return new DDUIXRangeConstraint(
    isInteger ? DDUIXValueType.Integer : DDUIXValueType.Float,
    min,
    max,
    source,
  );
}

function subtractRangeConstraints(
  a: DDUIXRangeConstraint,
  b: DDUIXRangeConstraint,
  source: DDUIXSource,
) {
  const isInteger = allInteger(a, b);

  const min =
    a.min && b.max ? createNumericValue(a.min.value - b.max.value, isInteger, source) : null;

  const max =
    a.max && b.min ? createNumericValue(a.max.value - b.min.value, isInteger, source) : null;

  return new DDUIXRangeConstraint(
    isInteger ? DDUIXValueType.Integer : DDUIXValueType.Float,
    min,
    max,
    source,
  );
}

function offsetRangeConstraint(range: DDUIXRangeConstraint, offset: number, source: DDUIXSource) {
  const isInteger = range.type === DDUIXValueType.Integer && Number.isInteger(offset);

  const min =
    range.min === null ? null : createNumericValue(range.min.value + offset, isInteger, source);

  const max =
    range.max === null ? null : createNumericValue(range.max.value + offset, isInteger, source);

  return new DDUIXRangeConstraint(
    isInteger ? DDUIXValueType.Integer : DDUIXValueType.Float,
    min,
    max,
    source,
  );
}

function subtractRangeFromLiteral(
  value: DDUIXInteger | DDUIXFloat,
  range: DDUIXRangeConstraint,
  source: DDUIXSource,
) {
  const isInteger = allInteger(value, range);

  const min =
    range.max === null
      ? null
      : createNumericValue(value.value - range.max.value, isInteger, source);

  const max =
    range.min === null
      ? null
      : createNumericValue(value.value - range.min.value, isInteger, source);

  return new DDUIXRangeConstraint(
    isInteger ? DDUIXValueType.Integer : DDUIXValueType.Float,
    min,
    max,
    source,
  );
}

//#endregion
