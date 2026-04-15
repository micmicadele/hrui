import { defineStore } from "pinia";
import {
  checkAttendanceDtr,
  extractAttendanceEvaluatorDtr,
  finalizeAttendanceDtr,
  printAttendanceEvaluatorSheet,
  updateAttendanceLogs,
  updateAttendanceMassLogs,
  updateAttendanceRangeTimeId,
  updateAttendanceRemarks,
  updateAttendanceSingleTimeId,
} from "src/services/utility/attendanceWorkflowService";

const storeName = "attendance-evaluator-extraction-store";

export const useAttendanceEvaluatorExtractionStore = defineStore(
  storeName,
  () => {
  const extractDtr = async (EmpID, month, year, UserID) => {
    return extractAttendanceEvaluatorDtr({
      empId: EmpID,
      month,
      year,
      userId: UserID,
    });
  };

  const updateRemarks = async (formData) => updateAttendanceRemarks(formData);

  const updateLogs = async (formData) => updateAttendanceLogs(formData);
  const updateMassLogs = async (formData) => updateAttendanceMassLogs(formData);

  const updateSingleTimeID = async (formData) => {
    return updateAttendanceSingleTimeId(formData);
  };

  const updateRangeTimeID = async (formData) => {
    return updateAttendanceRangeTimeId(formData);
  };

  const finalizeDTR = async (formData) => finalizeAttendanceDtr(formData);

  const printAttendanceSheet = async (formData) => {
    return printAttendanceEvaluatorSheet({
      empId: formData.empid,
      month: formData.month,
      year: formData.year,
    });
  };

  const checkDTR = async (formData) => checkAttendanceDtr(formData);

  return {
    printAttendanceSheet,
    extractDtr,
    updateRemarks,
    updateSingleTimeID,
    updateLogs,
    updateRangeTimeID,
    updateMassLogs,
    finalizeDTR,
    checkDTR,
  };
});
