import { defineStore } from "pinia";
import {
  fetchYearlyAttendanceDetails,
  finalizeYearlyAttendanceSummary,
  generateYearlyAttendanceExcelData,
} from "src/services/utility/attendanceWorkflowService";

const storeName = "yearly-attendance-summary-store";

export const useYearlyAttendanceStore = defineStore(storeName, () => {
  const extractDTR = async (formData) => finalizeYearlyAttendanceSummary(formData);

  const getDetails = async (year) => fetchYearlyAttendanceDetails(year);

  const generateExcel = async (formData) =>
    generateYearlyAttendanceExcelData(formData);

  return {
    extractDTR,
    getDetails,
    generateExcel,
  };
});
