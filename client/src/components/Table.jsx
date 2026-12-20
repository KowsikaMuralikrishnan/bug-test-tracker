import React from 'react';

export function Table({ headers, rows, columns, pageSize = 10, onPageChange }) {
  const totalRows = rows.length;
  const paginatedRows = rows.slice((pageSize - 1) * 10, rows.length); // placeholder; real pagination handled in parent
  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            {headers.map(h => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {paginatedRows.map(row => (
            <tr key={row.id}>
              {columns.map(col => (
                <td key={col}>{col.value}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
