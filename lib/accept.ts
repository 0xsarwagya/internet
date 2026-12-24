function qualityOf(parameters: readonly string[]): number {
  const quality = parameters.find((parameter) => parameter.startsWith("q="));
  return quality ? Number.parseFloat(quality.slice(2)) || 0 : 1;
}

/** Whether a request names Markdown and does not like HTML more. Wildcards mean HTML. */
export function prefersMarkdown(acceptHeader: string | null): boolean {
  const qualities = new Map(
    (acceptHeader ?? "").split(",").map((range) => {
      const [mediaType = "", ...parameters] = range
        .split(";")
        .map((part) => part.trim().toLowerCase());
      return [mediaType, qualityOf(parameters)] as const;
    }),
  );
  const markdown = qualities.get("text/markdown") ?? 0;
  return markdown > 0 && markdown >= (qualities.get("text/html") ?? 0);
}
