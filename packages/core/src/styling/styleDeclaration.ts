import type { DDUIXNamespacedIdentifier, DDUIXIdentifierMap } from "../identifiers";
import type { DDUIXSource } from "../source";

import type { DDUIXLonghandStyleProperty, DDUIXShorthandStyleProperty } from "./styleProperty";

export class DDUIXStyleDeclaration {
  constructor(
    public readonly component: DDUIXNamespacedIdentifier,
    public readonly properties: DDUIXIdentifierMap<
      DDUIXShorthandStyleProperty | DDUIXLonghandStyleProperty
    >,
    public source: DDUIXSource,
  ) {}
}
