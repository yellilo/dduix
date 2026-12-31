import type { DDUIXNamespacedIdentifier, DDUIXSource } from "@dduix/core";
import { DDUIBuilder } from "../ddui";
import type { DDUIXLayoutElement } from "../layoutElement";

import { DDUIXCompiledDefinition } from "./base";

export class DDUIXCompiledRootDefinition extends DDUIXCompiledDefinition {
  constructor(
    identifier: DDUIXNamespacedIdentifier,
    rootPoint: DDUIXNamespacedIdentifier,
    markup: DDUIXLayoutElement[],
    source: DDUIXSource,
  ) {
    const data = DDUIBuilder.createRoot(identifier, rootPoint, markup);
    super(identifier, data, source);
  }
}
