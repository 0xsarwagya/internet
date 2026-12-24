import { Fragment } from "react";

type CompatibilityRow = Record<string, string | undefined> & { note?: string };

type CompatibilityColumn = { key: string; label: string };

const DEFAULT_COLUMNS: CompatibilityColumn[] = [
  { key: "runtime", label: "Runtime" },
  { key: "adapter", label: "Adapter" },
  { key: "request", label: "Request" },
  { key: "connect", label: "Connect" },
  { key: "read", label: "Read" },
  { key: "write", label: "Write" },
  { key: "notify", label: "Notify" },
];

export function CompatibilityMatrix({
  rows,
  columns = DEFAULT_COLUMNS,
}: {
  rows: CompatibilityRow[];
  columns?: CompatibilityColumn[];
}) {
  return (
    <table>
      <thead>
        <tr>
          {columns.map(({ key, label }) => (
            <th key={key} scope="col">
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <Fragment key={columns.map(({ key }) => row[key]).join("-")}>
            <tr>
              {columns.map(({ key }) => (
                <td key={key}>{row[key]}</td>
              ))}
            </tr>
            {row.note ? (
              <tr>
                <td colSpan={columns.length} className="text-stone">
                  {row.note}
                </td>
              </tr>
            ) : null}
          </Fragment>
        ))}
      </tbody>
    </table>
  );
}
