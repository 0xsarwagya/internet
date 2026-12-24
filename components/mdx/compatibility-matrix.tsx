import { Fragment } from "react";

import { DEFAULT_COLUMNS, type CompatibilityColumn, type CompatibilityRow } from "@/lib/compatibility";

export function CompatibilityMatrix({
  rows,
  columns = DEFAULT_COLUMNS,
}: {
  rows: CompatibilityRow[];
  columns?: readonly CompatibilityColumn[];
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
