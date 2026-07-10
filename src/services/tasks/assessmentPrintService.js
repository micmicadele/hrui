import { requestPrintBlob } from "src/services/print/printService";

export const requestAssessmentPrint = (taskPath, id) =>
  requestPrintBlob({
    url: `/api/tasks/${taskPath}/print/individual/${id}`,
  });

export const requestOverallAssessmentPrint = (taskPath, id) =>
  requestPrintBlob({
    url: `/api/tasks/${taskPath}/print/overall/${id}`,
  });

export const requestBlankAssessmentPrint = (taskPath, id) =>
  requestPrintBlob({
    url: `/api/tasks/${taskPath}/print/blank-form/${id}`,
  });
