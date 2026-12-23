import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { IDocTable } from "./interface";

const DocTableBase = ({ columns, rows }: IDocTable) => {
  return (
    <div className="doc-table-wrap">
      <table className="doc-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column}>{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const DocTable = registerComponent("DocTable", DocTableBase);

export { DocTable };
