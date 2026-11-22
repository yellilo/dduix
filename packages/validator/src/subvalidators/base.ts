import type { DDUIXError } from "@dduix/core";
import type { DDUIXInternalValidator } from "../validator";

export class DDUIXInternalSubvalidator {
  get definitions() {
    return this.validator.definitions;
  }

  constructor(public validator: DDUIXInternalValidator) {}

  raise(error: DDUIXError) {
    this.validator.raise(error);
  }
}
