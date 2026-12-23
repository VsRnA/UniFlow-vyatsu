import { createCatalogWorkbook } from '#lib/catalogWorkbook.js';

export default async () => {
  const workbook = await createCatalogWorkbook();
  return Buffer.from(await workbook.xlsx.writeBuffer());
};
