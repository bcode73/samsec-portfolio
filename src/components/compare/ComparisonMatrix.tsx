import { cn } from "@/lib/utils";

export interface MatrixRow {
  label: string;
  // One cell per product column, in the same order as `columns` after the
  // first (header) column.
  cells: string[];
}

// A horizontally-scrollable comparison table. The first entry in `columns` is
// the row-label header; the rest are the products being compared. The product
// column at `highlightColumn` (0-based, counted among the product columns) is
// tinted to draw the eye to the first-party option.
export function ComparisonMatrix({
  columns,
  rows,
  highlightColumn = 0,
  note,
}: {
  columns: string[];
  rows: MatrixRow[];
  highlightColumn?: number;
  note?: string;
}) {
  const productColumns = columns.slice(1);

  return (
    <div>
      <div className="overflow-x-auto rounded-2xl border border-ink-100 dark:border-ink-700">
        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-ink-100 dark:border-ink-700">
              <th
                scope="col"
                className="p-4 align-bottom font-mono text-[11px] uppercase tracking-wide text-ink-400 dark:text-ink-500"
              >
                {columns[0]}
              </th>
              {productColumns.map((col, i) => (
                <th
                  key={col}
                  scope="col"
                  className={cn(
                    "p-4 align-bottom font-display text-base font-medium",
                    i === highlightColumn
                      ? "bg-accent-100/60 text-accent-600 dark:bg-accent-500/10 dark:text-accent-300"
                      : "text-ink-950 dark:text-white"
                  )}
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.label}
                className="border-b border-ink-100 align-top last:border-0 dark:border-ink-800"
              >
                <th
                  scope="row"
                  className="p-4 font-medium text-ink-700 dark:text-ink-200"
                >
                  {row.label}
                </th>
                {row.cells.map((cell, i) => (
                  <td
                    key={i}
                    className={cn(
                      "p-4 leading-relaxed text-ink-600 dark:text-ink-300",
                      i === highlightColumn &&
                        "bg-accent-100/40 text-ink-800 dark:bg-accent-500/10 dark:text-ink-100"
                    )}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {note ? <p className="mt-3 text-xs text-ink-400 dark:text-ink-500">{note}</p> : null}
    </div>
  );
}
