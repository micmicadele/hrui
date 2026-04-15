import { apiClient } from "src/services/api/client";
import { requestPrintBlob } from "src/services/print/printService";
import { addRowNumbers, mapItems, toArray } from "src/utils/listTransformers";

const addPmlField = (rows = []) =>
  mapItems(rows, (row) => ({
    ...row,
    pml: Number(row.pl ?? 0) + Number(row.ml ?? 0),
  }));

const stripYearlySummaryFields = (rows = []) =>
  mapItems(rows, ({ total_suspensions, absences, ...rest }) => rest);

export const extractAttendanceEvaluatorDtr = async ({
  empId,
  month,
  year,
  userId,
}) => {
  const { data } = await apiClient.get(
    `/api/utility/dtr-extraction/calculate/${empId}/${month}/${year}/${userId}`
  );

  return {
    rows: addPmlField(data?.rows),
    is_finalized: data?.is_finalized ?? 0,
  };
};

export const updateAttendanceRemarks = (formData) =>
  apiClient.post(`/api/utility/libraries/update-remarks`, formData);

export const updateAttendanceLogs = (formData) =>
  apiClient.post(`/api/utility/libraries/update-logs`, formData);

export const updateAttendanceMassLogs = (formData) =>
  apiClient.post(`/api/utility/libraries/update-mass-logs`, formData);

export const updateAttendanceSingleTimeId = (formData) =>
  apiClient.post(`/api/utility/libraries/update-single-time-id`, formData);

export const updateAttendanceRangeTimeId = (formData) =>
  apiClient.post(`/api/utility/libraries/update-range-time-id`, formData);

export const finalizeAttendanceDtr = (formData) =>
  apiClient.post(`/api/utility/dtr-extraction/finalize-dtr`, formData);

export const printAttendanceEvaluatorSheet = ({ empId, month, year }) =>
  requestPrintBlob({
    url: `/api/utility/print/generate-timekeeper/${empId}/${month}/${year}`,
  });

export const checkAttendanceDtr = (formData) =>
  apiClient.post(`/api/utility/dtr-extraction/check-unextracted-dtr`, formData);

export const extractManagersAttendanceDtr = async (formData) => {
  const { data } = await apiClient.post(
    `/api/utility/managers-attendance/calculate`,
    formData
  );

  return {
    rows: addPmlField(data?.raw),
    summary: data?.summary,
  };
};

export const printManagersAttendanceSheet = ({ empId, month, year }) =>
  requestPrintBlob({
    url: `/api/utility/print/generate-managers-attendance/${empId}/${month}/${year}`,
  });

export const fetchManagersLogsManagers = (empId, isHr) =>
  apiClient.get(
    `/api/utility/managers-logs/get-listed-managers/${empId}/${isHr}`
  );

export const initializeManagersLogsForm = (formData) =>
  apiClient.post(`/api/utility/managers-logs/initialize-form`, formData);

export const saveManagersLogs = (formData) =>
  apiClient.post(`/api/utility/managers-logs/save-logs`, formData);

export const finalizeYearlyAttendanceSummary = (formData) =>
  apiClient.post(`/api/utility/dtr/finalizeYearlySummary`, formData);

export const fetchYearlyAttendanceDetails = async (year) => {
  const { data } = await apiClient.get(
    `/api/utility/dtr/yearlySummary/${year}`
  );

  return addRowNumbers(toArray(data));
};

export const generateYearlyAttendanceExcelData = async (formData) => {
  const { data } = await apiClient.post(
    `/api/utility/dtr/generateExcel`,
    formData
  );

  return {
    branch: stripYearlySummaryFields(data?.branch),
    ho: stripYearlySummaryFields(data?.ho),
  };
};
