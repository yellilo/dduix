import type { DDUIXInternalValidator } from "../validator";

import { DDUIXInternalExpressionSubvalidator } from "./expression";
import { DDUIXInternalMarkupSubvalidator } from "./markup";
import { DDUIXInternalStylingSubvalidator } from "./styling";

export class DDUIXInternalSubvalidators {
  expression: DDUIXInternalExpressionSubvalidator;
  markup: DDUIXInternalMarkupSubvalidator;
  styling: DDUIXInternalStylingSubvalidator;

  constructor(validator: DDUIXInternalValidator) {
    this.expression = new DDUIXInternalExpressionSubvalidator(validator);
    this.markup = new DDUIXInternalMarkupSubvalidator(validator);
    this.styling = new DDUIXInternalStylingSubvalidator(validator);
  }
}
