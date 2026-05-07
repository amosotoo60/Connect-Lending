// src/utils/exportCSV.js
// Usage: exportCSV(rows, 'customers') — automatically downloads a .csv file

export function exportCSV(data, filename = 'export') {
    if (!data || data.length === 0) {
      alert('No data to export.');
      return;
    }
  
    const headers = Object.keys(data[0]);
  
    const csvRows = [
      headers.join(','),
      ...data.map(row =>
        headers.map(h => {
          const val = row[h] === null || row[h] === undefined ? '' : row[h];
          const str = String(val).replace(/"/g, '""');
          return str.includes(',') || str.includes('"') || str.includes('\n')
            ? `"${str}"`
            : str;
        }).join(',')
      )
    ];
  
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${filename}-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }