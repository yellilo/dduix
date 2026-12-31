import type { DDUIXNamespacedIdentifier, DDUIXSource } from "@dduix/core";
import { DDUIBuilder } from "../ddui";

import { DDUIXCompiledDefinition } from "./base";

export class DDUIXCompiledStyleDefinition extends DDUIXCompiledDefinition {
  constructor(
    identifier: DDUIXNamespacedIdentifier,
    declarations: {
      [component: string]: Record<string, unknown>;
    },
    source: DDUIXSource,
  ) {
    const data = DDUIBuilder.createStyle(identifier, declarations);
    super(identifier, data, source);
  }
}
