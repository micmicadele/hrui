import { defineStore } from "pinia";
import { employeeHistoryService } from "src/services/employee/employeeHistoryService";

const storeName = "records";

export const useRecordsStore = defineStore(storeName, () => {
  const getRecords = (employeeId) =>
    employeeHistoryService.fetchRecords(employeeId);

  const saveRecords = (formData) => employeeHistoryService.saveRecord(formData);

  const deleteRecords = (id, userId) =>
    employeeHistoryService.deleteRecord(id, userId);

  const getEmployeeDetails = (employeeId) =>
    employeeHistoryService.fetchEmployeeRecordDetails(employeeId);

  return {
    getRecords,
    saveRecords,
    deleteRecords,
    getEmployeeDetails,
  };
});
