import storage from '#infrastructure/storage.js';
import assert from 'node:assert/strict';
assert.equal(storage.endpoint, 'http://127.0.0.1:14569');
assert.equal(storage.bucketName, 'uniflow-demo');
const object_key = 'demo/anna/lab-3.pdf';
const content_type = 'application/pdf';
const stream = 'BT /F1 14 Tf 50 750 Td (UniFlow - Database Lab 3: SELECT 1;) Tj ET';
const objects = [
  '<< /Type /Catalog /Pages 2 0 R >>',
  '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
  '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
  '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
];
let pdf = '%PDF-1.4\n';
let xref = 'xref\n0 6\n0000000000 65535 f \n';
objects.forEach((object, i) => {
  xref += String(pdf.length).padStart(10, '0') + ' 00000 n \n';
  pdf += `${i + 1} 0 obj\n${object}\nendobj\n`;
});
pdf += xref + 'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + pdf.length + '\n%%EOF\n';
await storage.upload(Buffer.from(pdf), object_key, { contentType: content_type });
await storage.upload(Buffer.from(pdf), 'demo/materials/example.pdf', { contentType: content_type });
console.log(JSON.stringify({ object_key, content_type, file_size: pdf.length, file_name: 'lab-3.pdf' }));
