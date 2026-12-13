import type { DDUIXExpression } from "../expressions";
import type { DDUIXIdentifier, DDUIXNamespacedIdentifier } from "../identifiers";
import type { DDUIXSource } from "../source";
import type { DDUIXValue } from "../value";

export class DDUIXElementAttribute {
  constructor(
    public readonly identifier: DDUIXIdentifier,
    public readonly value: DDUIXValue | DDUIXExpression,
    public readonly source: DDUIXSource,
  ) {}
}

export class DDUIXElementDecorator {
  constructor(
    public readonly identifier: DDUIXNamespacedIdentifier,
    public readonly value: DDUIXValue | DDUIXExpression,
    public readonly source: DDUIXSource,
  ) {}
}
