import type { DDUIXDefinition } from "../definitions";
import type { DDUIXSource } from "../source";
import { DDUIXExpression } from "./base";
import type { DDUIXExpressionEvaluationContext } from "./contexts";

export enum DDUIXLogicalOperator {
  And = "AND",
  Or = "OR",
}

export class DDUIXLogicalExpression extends DDUIXExpression {
  constructor(
    public operator: DDUIXLogicalOperator,
    public left: DDUIXExpression,
    public right: DDUIXExpression,
    source: DDUIXSource,
  ) {
    super(source);
  }

  evaluate(context: DDUIXExpressionEvaluationContext) {
    const left = this.left.evaluate(context);

    if (this.operator === DDUIXLogicalOperator.And ? left.isFalsy : left.isTruthy) {
      return left;
    }

    return this.right.evaluate(context);
  }

  getPossibleResults(definition: DDUIXDefinition) {
    return [
      ...this.left.getPossibleResults(definition),
      ...this.right.getPossibleResults(definition),
    ];
  }
}
