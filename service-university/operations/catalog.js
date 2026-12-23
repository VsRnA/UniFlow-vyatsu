import importBatch from '#controllers/catalog/importBatch.js';
import getAcademicContext from '#controllers/catalog/getAcademicContext.js';

export default {
  importUniversityCatalogBatch: { handler: importBatch },
  getUniversityPersonAcademicContext: { handler: getAcademicContext },
};
