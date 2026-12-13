import { DDUIXConstraint } from "../constraints";
import { DDUIXValueType } from "../enums";
import type { DDUIXSource } from "../source";
import { DDUIXBoolean } from "../value";
import { DDUIXExpression } from "./base";
import { DDUIXBinaryExpression } from "./binary";
import type { DDUIXExpressionEvaluationContext } from "./contexts";

export enum DDUIXComparisonOperator {
  Equal = "EQUAL",
  NotEqual = "NOT_EQUAL",
  LessThan = "LESS_THAN",
  LessThanOrEqual = "LESS_THAN_OR_EQUAL",
  GreaterThan = "GREATER_THAN",
  GreaterThanOrEqual = "GREATER_THAN_OR_EQUAL",
}

export class DDUIXComparisonExpression extends DDUIXBinaryExpression {
  constructor(
    public operator: DDUIXComparisonOperator,
    left: DDUIXExpression,
    right: DDUIXExpression,
    source: DDUIXSource,
  ) {
    super(left, right, source);
  }

  evaluate(context: DDUIXExpressionEvaluationContext) {
    const left = this.left.evaluate(context);
    const right = this.right.evaluate(context);
    const equal = left.equals(right);

    let value: boolean;

    switch (this.operator) {
      case DDUIXComparisonOperator.Equal:
        value = equal;
        break;
      case DDUIXComparisonOperator.NotEqual:
        value = !equal;
        break;
      case DDUIXComparisonOperator.LessThan:
        value = left.value < right.value;
        break;
      case DDUIXComparisonOperator.LessThanOrEqual:
        value = equal || left.value < right.value;
        break;
      case DDUIXComparisonOperator.GreaterThan:
        value = left.value > right.value;
        break;
      case DDUIXComparisonOperator.GreaterThanOrEqual:
        value = equal || left.value > right.value;
        break;
    }

    return new DDUIXBoolean(value, this.source);
  }

  getPossibleResults() {
    return [new DDUIXConstraint(DDUIXValueType.Boolean, this.source)];
  }
}
