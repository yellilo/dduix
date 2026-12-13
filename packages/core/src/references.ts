import type { DDUIXIdentifier } from "./identifiers";
import type { DDUIXSource } from "./source";

export class DDUIXReference {
  constructor(public readonly source: DDUIXSource) {}
}

export class DDUIXAttributeValueReference extends DDUIXReference {
  constructor(
    public readonly attribute: DDUIXIdentifier,
    source: DDUIXSource,
  ) {
    super(source);
  }
}

export class DDUIXDecoratorValueReference extends DDUIXReference {}
