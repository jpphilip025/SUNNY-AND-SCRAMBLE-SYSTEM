export const exportToCSV = (data: any[], filename: string) => {
  if (!data || !data.length) return;
  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row => headers.map(fieldName => JSON.stringify(row[fieldName], (_, value) => value === null ? '' : value)).join(','))
  ].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};

export const exportToDoc = (title: string, data: any[], filename: string) => {
  let html = `<html><head><title>${title}</title></head><body><h1>${title}</h1><table border="1" style="border-collapse: collapse; width: 100%;">`;
  
  if (data.length > 0) {
    // Headers
    html += "<thead><tr>";
    Object.keys(data[0]).forEach(key => {
      html += `<th style="padding: 8px; background-color: #f2f2f2;">${key}</th>`;
    });
    html += "</tr></thead><tbody>";
    
    // Rows
    data.forEach(row => {
      html += "<tr>";
      Object.values(row).forEach(val => {
        html += `<td style="padding: 8px;">${String(val)}</td>`;
      });
      html += "</tr>";
    });
    html += "</tbody>";
  }
  
  html += "</table></body></html>";

  const blob = new Blob(['\ufeff', html], {
    type: 'application/msword'
  });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${filename}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const printPDF = () => {
  window.print();
};
