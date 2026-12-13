import { DDUIXConstraint } from "../constraints";
import { DDUIXValueType } from "../enums";
import type { DDUIXSource } from "../source";
import { DDUIXBoolean } from "../value";
import { DDUIXExpression } from "./base";
import type { DDUIXExpressionEvaluationContext } from "./contexts";

export class DDUIXNegationExpression extends DDUIXExpression {
  constructor(
    public expression: DDUIXExpression,
    source: DDUIXSource,
  ) {
    super(source);
  }

  evaluate(context: DDUIXExpressionEvaluationContext) {
    const value = this.expression.evaluate(context);
    return new DDUIXBoolean(value.isFalsy, this.source);
  }

  getPossibleResults() {
    return [new DDUIXConstraint(DDUIXValueType.Boolean, this.source)];
  }
}
