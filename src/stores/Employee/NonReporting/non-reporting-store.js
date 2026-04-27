import { defineStore } from "pinia";
import { employeeMonitoringService } from "src/services/employee/employeeMonitoringService";

const storeName = "non-reporting-store";

export const useNonReportingStore = defineStore(storeName, () => {
  const fetchDashboard = () =>
    employeeMonitoringService.fetchNonReportingDashboard();

  const extractNonReporting = (formData) =>
    employeeMonitoringService.extractNonReporting(formData);

  const saveData = (formData) =>
    employeeMonitoringService.submitNonReporting(formData);

  const printMemo = (uid) => employeeMonitoringService.printMemorandum(uid);

  const cancelMemo = (uid) => employeeMonitoringService.cancelMemorandum(uid);

  const fetchData = (formData) => employeeMonitoringService.fetchData(formData);

  const fetchForApproval = (empid) =>
    employeeMonitoringService.fetchForApproval(empid);

  const approveFilings = (formData) =>
    employeeMonitoringService.approveFilings(formData);

  return {
    fetchDashboard,
    extractNonReporting,
    saveData,
    printMemo,
    cancelMemo,
    fetchData,
    fetchForApproval,
    approveFilings,
  };
});
