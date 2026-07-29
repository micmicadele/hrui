import { defineStore } from "pinia";
import {
  fetchManagersLogsManagers,
  initializeManagersLogsForm,
  saveManagersLogs,
} from "src/services/utility/attendanceWorkflowService";

const storeName = "managers-logs-encoding-store";

export const useManagersLogsEncodingStore = defineStore(storeName, () => {
  const getManagers = async (empid, is_hr) =>
    fetchManagersLogsManagers(empid, is_hr);

  const initializeForm = async (formData) =>
    initializeManagersLogsForm(formData);

  const saveData = async (formData) => saveManagersLogs(formData);

  return {
    getManagers,
    initializeForm,
    saveData,
  };
});
