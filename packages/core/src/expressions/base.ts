import type { DDUIXConstraint } from "../constraints";
import type { DDUIXDefinition } from "../definitions";
import type { DDUIXSource } from "../source";
import type { DDUIXValue } from "../value";
import type { DDUIXExpressionEvaluationContext } from "./contexts";

export abstract class DDUIXExpression {
  constructor(public source: DDUIXSource) {}

  abstract evaluate(context: DDUIXExpressionEvaluationContext): DDUIXValue;
  abstract getPossibleResults(definition: DDUIXDefinition): (DDUIXValue | DDUIXConstraint)[];
}
