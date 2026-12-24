import { DDUIXPunctuation, DDUIXSource } from "@dduix/core";

export class DDUIXComment {
  constructor(
    /** The text content of the comment. */
    public content: string,
    /** Whether the comment is at the end of a line containing other code. */
    public isTrailing: boolean,
    public source: DDUIXSource,
  ) {}

  toString() {
    return `${DDUIXPunctuation.CommentPrefix} ${this.content}`;
  }
}
