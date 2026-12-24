export type CompatibilityRow = Record<string, string | undefined> & { note?: string };

export type CompatibilityColumn = { key: string; label: string };

export const DEFAULT_COLUMNS: readonly CompatibilityColumn[] = [
  { key: "runtime", label: "Runtime" },
  { key: "adapter", label: "Adapter" },
  { key: "request", label: "Request" },
  { key: "connect", label: "Connect" },
  { key: "read", label: "Read" },
  { key: "write", label: "Write" },
  { key: "notify", label: "Notify" },
];
