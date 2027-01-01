import { DDUIXError } from "../errors";
import { DDUIXExpression } from "./base";

export class DDUIXInvalidExpression extends DDUIXExpression {
  evaluate(): never {
    throw new DDUIXError("Failed to evaluate invalid expression", this.source);
  }

  getPossibleResults() {
    return [];
  }
}
