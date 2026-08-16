// Free OpenRouter models sometimes prepend reasoning or classifier output
// ("User Safety: safe", "<think>...") to the summary. The prompt requires the
// document to open with a single-hash "# Meeting Notes & Summary" heading, so
// anything before that heading is model preamble rather than summary content.

const reasoningBlockPattern = /<(think|thinking|reasoning)>[\s\S]*?<\/\1>/gi;
const orphanReasoningClosePattern =
  /^[\s\S]*?<\/(?:think|thinking|reasoning)>/i;
const documentHeadingPattern = /^# .+/m;

// A summary with no top-level heading did not follow the prompt at all, which
// usually means the response was preamble the sanitizer could not strip.
export function hasSummaryHeading(markdown: string): boolean {
  return documentHeadingPattern.test(markdown);
}

export function sanitizeSummaryMarkdown(markdown: string): string {
  const withoutReasoning = markdown
    .replace(reasoningBlockPattern, "")
    .replace(orphanReasoningClosePattern, "");

  const heading = documentHeadingPattern.exec(withoutReasoning);
  const fromHeading =
    heading === null ? withoutReasoning : withoutReasoning.slice(heading.index);

  // If stripping consumed everything, the response had an unexpected shape and
  // the raw text is more useful to the reader than an empty document.
  const trimmed = fromHeading.trim();
  return trimmed.length > 0 ? trimmed : markdown.trim();
}
