import type { DDUIXInternalValidator } from "../validator";

import { DDUIXInternalMarkupSubvalidator } from "./markup";
import { DDUIXInternalStylingSubvalidator } from "./styling";

export class DDUIXInternalSubvalidators {
  markup: DDUIXInternalMarkupSubvalidator;
  styling: DDUIXInternalStylingSubvalidator;

  constructor(validator: DDUIXInternalValidator) {
    this.markup = new DDUIXInternalMarkupSubvalidator(validator);
    this.styling = new DDUIXInternalStylingSubvalidator(validator);
  }
}
