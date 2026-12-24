import type { DDUIXComment } from "@dduix/core";

export function getDocumentationFromComments(comments: DDUIXComment[], line: number) {
  let group = [];
  let previousLine = -1;

  for (const comment of comments) {
    if (comment.isTrailing) continue;

    if (previousLine !== -1 && comment.source.start.line !== previousLine + 1) {
      group = [];
    }

    group.push(comment);
    previousLine = comment.source.end.line;
  }

  if (previousLine === line - 1 && group.length > 0) {
    return group.map(c => c.content).join("\n");
  }
}
