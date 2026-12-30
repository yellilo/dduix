import type { DDUIXComponentDefinition } from "../definitions";
import type { DDUIXIdentifierMap } from "../identifiers";
import type { DDUIXElementAttribute } from "../markup";
import type { DDUIXValue } from "../value";

export abstract class DDUIXExpressionEvaluationContext {
  constructor() {}
}

export class DDUIXComponentExpressionEvaluationContext extends DDUIXExpressionEvaluationContext {
  constructor(
    public definition: DDUIXComponentDefinition,
    public attributes: DDUIXIdentifierMap<DDUIXElementAttribute>,
  ) {
    super();
  }
}

export class DDUIXDecoratorExpressionEvaluationContext extends DDUIXExpressionEvaluationContext {
  constructor(public value: DDUIXValue) {
    super();
  }
}
