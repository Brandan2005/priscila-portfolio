/**
 * ExportService.js
 * Exportación genérica a CSV (se abre directo en Excel) y PDF (tabla simple,
 * dibujada a mano con jsPDF — sin dependencias extra como autotable).
 */
// jsPDF es pesado (~150kb) y solo lo usan dos pantallas — se carga bajo demanda
// en exportPDFTable(), no en el bundle principal.

function downloadBlob(content, filename, mime) {
  const blob = new Blob([content], { type: mime });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

const csvEscape = (val) => {
  const s = String(val ?? '');
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/**
 * columns: [{ header: 'Fecha', key: 'fecha' }, ...]
 * rows: [{ fecha: '...', ... }, ...]
 */
export function exportCSV(columns, rows, filename) {
  const lines = [
    columns.map(c => csvEscape(c.header)).join(';'),
    ...rows.map(r => columns.map(c => csvEscape(r[c.key])).join(';'))
  ];
  // BOM para que Excel detecte UTF-8 correctamente (tildes, ñ, $)
  downloadBlob('﻿' + lines.join('\n'), filename, 'text/csv;charset=utf-8');
}

/**
 * Tabla simple en PDF, con salto de página automático.
 */
export async function exportPDFTable({ title, subtitle, columns, rows, filename, totalsRow }) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth  = doc.internal.pageSize.getWidth();
  const marginX    = 40;
  const usableW    = pageWidth - marginX * 2;
  const colWidths  = columns.map(c => (c.width || 1 / columns.length) * usableW);
  let y = 50;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(title, marginX, y);
  y += 20;

  if (subtitle) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(subtitle, marginX, y);
    doc.setTextColor(0);
    y += 24;
  } else {
    y += 10;
  }

  const drawHeader = () => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    let x = marginX;
    columns.forEach((c, i) => { doc.text(String(c.header), x, y); x += colWidths[i]; });
    y += 6;
    doc.setDrawColor(200);
    doc.line(marginX, y, pageWidth - marginX, y);
    y += 14;
    doc.setFont('helvetica', 'normal');
  };

  drawHeader();

  rows.forEach(row => {
    if (y > doc.internal.pageSize.getHeight() - 60) {
      doc.addPage();
      y = 50;
      drawHeader();
    }
    let x = marginX;
    columns.forEach((c, i) => {
      const text = String(row[c.key] ?? '');
      doc.text(text.length > 40 ? text.slice(0, 37) + '...' : text, x, y);
      x += colWidths[i];
    });
    y += 16;
  });

  if (totalsRow) {
    y += 6;
    doc.setDrawColor(150);
    doc.line(marginX, y, pageWidth - marginX, y);
    y += 16;
    doc.setFont('helvetica', 'bold');
    let x = marginX;
    columns.forEach((c, i) => {
      doc.text(String(totalsRow[c.key] ?? ''), x, y);
      x += colWidths[i];
    });
  }

  doc.save(filename);
}
