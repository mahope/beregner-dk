import type { ReactNode } from "react";

export interface ResponsiveTableColumn {
  key: string;
  header: ReactNode;
  /** Plain text for the stacked layout's row labels (defaults to header). */
  label?: string;
  align?: "left" | "right";
}

export interface ResponsiveTableProps {
  /** Visible caption; also the accessible name of the scroll region. */
  caption: string;
  hideCaption?: boolean;
  columns: ResponsiveTableColumn[];
  rows: Array<Record<string, ReactNode>>;
  /**
   * "stack": below 480 px each row becomes a small card (best for 2-4
   * columns). "scroll": a real scroll container with edge shadows that show
   * there is more (best for wide numeric tables). Neither scrolls the page.
   */
  mode?: "stack" | "scroll";
  /** First column is the row header (th scope="row"). */
  rowHeader?: boolean;
  className?: string;
}

export function ResponsiveTable({
  caption,
  hideCaption,
  columns,
  rows,
  mode = "stack",
  rowHeader = true,
  className,
}: ResponsiveTableProps) {
  const table = (
    <table className={`w-full border-collapse text-[0.9375rem] ${mode === "stack" ? "mb-stack" : ""}`}>
      <caption className={hideCaption ? "sr-only" : "mb-2 text-left text-sm text-ink-3"}>{caption}</caption>
      <thead>
        <tr>
          {columns.map((c) => (
            <th
              key={c.key}
              scope="col"
              className={`border-b-2 border-line bg-surface-2 px-3 py-2 font-semibold text-ink ${c.align === "right" ? "text-right" : "text-left"}`}
            >
              {c.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: rows are positional
          <tr key={i} className="border-b border-line">
            {columns.map((c, ci) => {
              const align = c.align === "right" ? "text-right tabular-nums" : "text-left";
              return ci === 0 && rowHeader ? (
                <th key={c.key} scope="row" className={`px-3 py-2 font-medium text-ink ${align}`}>
                  {row[c.key]}
                </th>
              ) : (
                <td key={c.key} data-label={c.label ?? (typeof c.header === "string" ? c.header : "")} className={`px-3 py-2 text-ink-2 ${align}`}>
                  {row[c.key]}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );

  if (mode === "stack") return <div className={`max-w-full ${className ?? ""}`}>{table}</div>;

  return (
    // biome-ignore lint/a11y/noNoninteractiveTabindex: a scroll region must be keyboard-scrollable (WCAG 2.1.1)
    <div role="region" aria-label={caption} tabIndex={0} className={`mb-scroll-x max-w-full rounded-md ${className ?? ""}`}>
      {table}
    </div>
  );
}
