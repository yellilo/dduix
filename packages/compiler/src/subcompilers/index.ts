import type { DDUIXInternalCompiler } from "../compiler";

import { DDUIXInternalMarkupSubcompiler } from "./markup";
import { DDUIXInternalStylingSubcompiler } from "./styling";

export class DDUIXInternalSubcompilers {
  markup: DDUIXInternalMarkupSubcompiler;
  styling: DDUIXInternalStylingSubcompiler;

  constructor(compiler: DDUIXInternalCompiler) {
    this.markup = new DDUIXInternalMarkupSubcompiler(compiler);
    this.styling = new DDUIXInternalStylingSubcompiler(compiler);
  }
}
