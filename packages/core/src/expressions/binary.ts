import type { DDUIXSource } from "../source";
import { DDUIXExpression } from "./base";

export abstract class DDUIXBinaryExpression extends DDUIXExpression {
  constructor(
    public left: DDUIXExpression,
    public right: DDUIXExpression,
    source: DDUIXSource,
  ) {
    super(source);
  }
}
