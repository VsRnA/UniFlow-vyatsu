import path from 'node:path';
import { ValidationError } from '#errors';

const PDF_TYPE = 'application/pdf';
const DOCX_TYPE = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

export default (file) => {
  if (!file) throw new ValidationError('Прикрепите файл');
  const fileName = path.basename(file.originalname.replaceAll('\\', '/'));
  const extension = path.extname(fileName).toLowerCase();
  const isPdf = extension === '.pdf' && file.buffer.subarray(0, 1024).includes(Buffer.from('%PDF-'));
  const isZip = file.buffer.subarray(0, 4).equals(Buffer.from([0x50, 0x4b, 0x03, 0x04]));
  const isDocx = extension === '.docx' && isZip
    && file.buffer.includes(Buffer.from('[Content_Types].xml'))
    && file.buffer.includes(Buffer.from('word/document.xml'));
  if (!isPdf && !isDocx) {
    throw new ValidationError('Поддерживаются только корректные файлы PDF и DOCX');
  }
  return {
    fileName: fileName.slice(0, 255),
    contentType: isPdf ? PDF_TYPE : DOCX_TYPE,
  };
};
