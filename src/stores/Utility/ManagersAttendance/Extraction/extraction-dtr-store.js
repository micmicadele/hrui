import { defineStore } from "pinia";
import {
  extractManagersAttendanceDtr,
  printManagersAttendanceSheet,
} from "src/services/utility/attendanceWorkflowService";

const storeName = "managers-attendance-extraction-store";

export const useManagersAttendanceExtractionStore = defineStore(storeName, () => {
  const extractDtr = async (formData) => extractManagersAttendanceDtr(formData);

  const printAttendance = async (formData) => {
    return printManagersAttendanceSheet({
      empId: formData.EmpID,
      month: formData.month,
      year: formData.year,
    });
  };

  return {
    extractDtr,
    printAttendance,
  };
});
