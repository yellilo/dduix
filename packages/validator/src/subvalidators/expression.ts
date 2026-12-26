import {
  DDUIXReferenceError,
  DDUIXValue,
  DDUIXExpression,
  DDUIXTernaryExpression,
  DDUIXLogicalExpression,
  DDUIXComparisonExpression,
  DDUIXArithmeticExpression,
  DDUIXValueType,
  DDUIXTypeError,
  DDUIXArithmeticOperator,
  DDUIXComparisonOperator,
  DDUIXDivisionByZeroError,
  DDUIXNegationExpression,
  DDUIXReferenceExpression,
  DDUIXPunctuation,
  DDUIXRedundantExpressionError,
} from "@dduix/core";

import type { MarkupContainerDefinition } from "../validator";

import { DDUIXInternalSubvalidator } from "./base";

export class DDUIXInternalExpressionSubvalidator extends DDUIXInternalSubvalidator {
  validate(expression: DDUIXExpression, scope: MarkupContainerDefinition): boolean {
    if (expression instanceof DDUIXTernaryExpression)
      return this.validateTernary(expression, scope);

    if (expression instanceof DDUIXLogicalExpression)
      return this.validateLogical(expression, scope);

    if (expression instanceof DDUIXComparisonExpression)
      return this.validateComparison(expression, scope);

    if (expression instanceof DDUIXArithmeticExpression)
      return this.validateArithmetic(expression, scope);

    if (expression instanceof DDUIXNegationExpression)
      return this.validateNegation(expression, scope);

    if (expression instanceof DDUIXReferenceExpression)
      return this.validateReference(expression, scope);

    return true;
  }

  private validateTernary(
    expression: DDUIXTernaryExpression,
    scope: MarkupContainerDefinition,
  ): boolean {
    const conditionValid = this.validate(expression.condition, scope);
    const trueValid = this.validate(expression.ifTrue, scope);
    const falseValid = this.validate(expression.ifFalse, scope);

    return conditionValid && trueValid && falseValid;
  }

  private validateLogical(
    expression: DDUIXLogicalExpression,
    scope: MarkupContainerDefinition,
  ): boolean {
    const leftValid = this.validate(expression.left, scope);
    const rightValid = this.validate(expression.right, scope);

    return leftValid && rightValid;
  }

  private validateComparison(
    expression: DDUIXComparisonExpression,
    scope: MarkupContainerDefinition,
  ): boolean {
    const { operator, left, right } = expression;

    const leftValid = this.validate(left, scope);
    const rightValid = this.validate(right, scope);

    if (
      operator === DDUIXComparisonOperator.Equal ||
      operator === DDUIXComparisonOperator.NotEqual
    ) {
      return leftValid && rightValid;
    }

    let operandsValid = true;

    const leftResults = left.getPossibleResults(scope);
    const rightResults = right.getPossibleResults(scope);
    for (const result of [...leftResults, ...rightResults]) {
      if (result.type === DDUIXValueType.Float) continue;
      if (result.type === DDUIXValueType.Integer) continue;

      this.raise(
        new DDUIXTypeError("Expected numeric operands in comparison expression", result.source),
      );
      operandsValid = false;
    }

    return leftValid && rightValid && operandsValid;
  }

  private validateArithmetic(
    expression: DDUIXArithmeticExpression,
    scope: MarkupContainerDefinition,
  ): boolean {
    const { operator, left, right } = expression;

    const leftValid = this.validate(expression.left, scope);
    const rightValid = this.validate(expression.right, scope);

    let operandsValid = true;

    const leftResults = left.getPossibleResults(scope);
    const rightResults = right.getPossibleResults(scope);
    for (const result of [...leftResults, ...rightResults]) {
      if (result.type === DDUIXValueType.Float) continue;
      if (result.type === DDUIXValueType.Integer) continue;
      if (operator === DDUIXArithmeticOperator.Add && result.type === DDUIXValueType.String)
        continue;

      this.raise(new DDUIXTypeError("Invalid operand in arithmetic expression", result.source));
      operandsValid = false;
    }

    if (operator === DDUIXArithmeticOperator.Divide) {
      for (const result of rightResults) {
        if (DDUIXValue.isNumeric(result) && result.value === 0) {
          this.raise(new DDUIXDivisionByZeroError("Cannot divide by zero", result.source));
          operandsValid = false;
        }
      }
    }

    return leftValid && rightValid && operandsValid;
  }

  private validateNegation(
    expression: DDUIXNegationExpression,
    scope: MarkupContainerDefinition,
  ): boolean {
    return this.validate(expression, scope);
  }

  private validateReference(
    expression: DDUIXReferenceExpression,
    scope: MarkupContainerDefinition,
  ): boolean {
    const { reference, fallback } = expression;

    if (!reference.getReferencedConstraint(scope)) {
      this.raise(
        new DDUIXReferenceError(
          "Referenced value does not exist in the current scope",
          reference.source,
        ),
      );
      return false;
    }

    const fallbackValid = fallback ? this.validate(fallback, scope) : true;

    if (reference.isNullable(scope)) {
      if (fallback) return fallbackValid;

      this.raise(
        new DDUIXReferenceError(
          `Nullable references must be assigned a fallback using the "${DDUIXPunctuation.NullCoalescingOperator}" operator`,
          reference.source,
        ),
      );
      return false;
    }

    if (fallback) {
      this.raise(
        new DDUIXRedundantExpressionError(
          "Redundant fallback expression provided for non-nullable reference",
          fallback.source,
        ),
      );
      return false;
    }

    return true;
  }
}
