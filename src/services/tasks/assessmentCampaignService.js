import { api } from "src/boot/axios";
import {
  requestAssessmentPrint,
  requestOverallAssessmentPrint,
} from "src/services/tasks/assessmentPrintService";

const mapRowsWithSequence = (rows = []) =>
  rows.map((row, index) => ({
    no: index + 1,
    ...row,
  }));

const mapCampaignRows = (rows = []) =>
  rows.map((row, index) => ({
    no: index + 1,
    evaluatee_name: row.evaluee_name?.trim?.() ?? row.evaluee_name ?? "",
    position: row.positn?.trim?.() ?? row.positn ?? "",
    evaluation_period: `${row.period} of ${row.year}`,
    ...row,
  }));

const fetchMappedRows = async (url, mapper = mapRowsWithSequence) => {
  const response = await api.get(url);
  const { data } = response;

  if (data?.length > 0) {
    return mapper(data);
  }

  return [];
};

export const createAssessmentCampaignService = ({
  taskPath,
  supportsSinglePost = false,
  supportsExcelExtract = false,
}) => {
  const basePath = `/api/tasks/${taskPath}`;

  return {
    save: (formData) => api.post(`${basePath}/save`, formData),
    fetchList: (year) => fetchMappedRows(`${basePath}/${year}`, mapCampaignRows),
    fetchEvaluators: (headId) =>
      fetchMappedRows(`${basePath}/evaluators/${headId}`),
    fetchAssessmentDetails: (headId, empid) =>
      api.get(`${basePath}/show/${headId}/${empid}`),
    updateAssessment: (formData, id) =>
      api.patch(`${basePath}/update/${id}`, formData),
    printAssessment: (id) => requestAssessmentPrint(taskPath, id),
    printOverallAssessment: (id) =>
      requestOverallAssessmentPrint(taskPath, id),
    post: (id) => api.patch(`${basePath}/post/${id}`),
    postSingle: supportsSinglePost
      ? (id) => api.patch(`${basePath}/post-single-assessment/${id}`)
      : null,
    extractExcel: supportsExcelExtract
      ? (year) => fetchMappedRows(`${basePath}/extract-excel/overall/${year}`, (rows) => rows)
      : null,
  };
};
