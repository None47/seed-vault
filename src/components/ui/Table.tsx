import { cn } from "@/lib/utils";

export function Table({ headers, rows, className }: { headers: string[]; rows: React.ReactNode[][]; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-xl border border-[color:var(--border)] bg-white", className)}>
      <table className="w-full text-left text-sm">
        <thead className="bg-[var(--bg-alt)] text-[var(--ink-soft)]">
          <tr>
            {headers.map((head) => (
              <th key={head} className="px-4 py-3 font-medium">
                {head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index} className="border-t border-[color:var(--border)]">
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} className="px-4 py-3 align-top">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
