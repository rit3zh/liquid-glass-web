import type { FC, ReactNode } from "react";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { IDocTable } from "./interface";

const DocTableBase: FC<IDocTable> = ({
  columns,
  rows,
}: IDocTable & React.ComponentProps<typeof DocTableBase>): React.ReactNode &
  React.JSX.Element => {
  return (
    <div className="doc-table-wrap">
      <table className="doc-table">
        <thead>
          <tr>
            {columns.map((column: string): React.JSX.Element => (
              <th key={column}>{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(
            (row: Array<ReactNode>, rowIndex: number): React.JSX.Element => (
              <tr key={rowIndex}>
                {row.map(
                  (cell: ReactNode, cellIndex: number): React.JSX.Element => (
                    <td key={cellIndex}>{cell}</td>
                  ),
                )}
              </tr>
            ),
          )}
        </tbody>
      </table>
    </div>
  );
};

const DocTable = registerComponent("DocTable", DocTableBase);

export { DocTable };
