import type { DDUIXColor } from "../color";
import type { DDUIXIdentifier, DDUIXIdentifierMap } from "../identifiers";
import type { DDUIXSource } from "../source";
import { DDUIXInteger, type DDUIXValue } from "../value";

export class DDUIXShorthandStyleProperty {
  constructor(
    public readonly identifier: DDUIXIdentifier,
    public readonly parameters: DDUIXValue[],
    public source: DDUIXSource,
  ) {}
}

export class DDUIXColorShorthandStyleProperty extends DDUIXShorthandStyleProperty {
  constructor(
    identifier: DDUIXIdentifier,
    public color: DDUIXColor,
    source: DDUIXSource,
  ) {
    const parameters = [
      new DDUIXInteger(color.red, color.source),
      new DDUIXInteger(color.green, color.source),
      new DDUIXInteger(color.blue, color.source),
    ];

    if (color.alpha !== undefined) {
      parameters.push(new DDUIXInteger(color.alpha, color.source));
    }

    super(identifier, parameters, source);
  }
}

export class DDUIXLonghandStyleProperty {
  constructor(
    public readonly identifier: DDUIXIdentifier,
    public readonly parameters: DDUIXIdentifierMap<DDUIXLonghandStylePropertyParameter>,
    public source: DDUIXSource,
  ) {}
}

export class DDUIXLonghandStylePropertyParameter {
  constructor(
    public readonly identifier: DDUIXIdentifier,
    public readonly value: DDUIXValue,
    public source: DDUIXSource,
  ) {}
}
