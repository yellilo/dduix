import type { DDUIXDefinition } from "../definitions";
import type { DDUIXSource } from "../source";
import { DDUIXExpression } from "./base";
import type { DDUIXExpressionEvaluationContext } from "./contexts";

export class DDUIXTernaryExpression extends DDUIXExpression {
  constructor(
    public condition: DDUIXExpression,
    public ifTrue: DDUIXExpression,
    public ifFalse: DDUIXExpression,
    source: DDUIXSource,
  ) {
    super(source);
  }

  evaluate(context: DDUIXExpressionEvaluationContext) {
    const condition = this.condition.evaluate(context);
    const expression = condition.isTruthy ? this.ifTrue : this.ifFalse;
    return expression.evaluate(context);
  }

  getPossibleResults(definition: DDUIXDefinition) {
    return [
      ...this.ifTrue.getPossibleResults(definition),
      ...this.ifFalse.getPossibleResults(definition),
    ];
  }
}
