import type { DDUIXValue } from "../value";
import { DDUIXExpression } from "./base";

export class DDUIXValueExpression extends DDUIXExpression {
  constructor(public value: DDUIXValue) {
    super(value.source);
  }

  evaluate() {
    return this.value;
  }

  getPossibleResults() {
    return [this.value];
  }
}
