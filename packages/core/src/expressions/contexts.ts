import type { DDUIXIdentifierMap } from "../identifiers";
import type { DDUIXElementAttribute } from "../markup";
import type { DDUIXValue } from "../value";

export abstract class DDUIXExpressionEvaluationContext {
  constructor() {}
}

export class DDUIXComponentExpressionEvaluationContext extends DDUIXExpressionEvaluationContext {
  constructor(public attributes: DDUIXIdentifierMap<DDUIXElementAttribute>) {
    super();
  }
}

export class DDUIXDecoratorExpressionEvaluationContext extends DDUIXExpressionEvaluationContext {
  constructor(public value: DDUIXValue) {
    super();
  }
}
