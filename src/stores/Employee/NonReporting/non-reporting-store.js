import { defineStore } from "pinia";
import { employeeMonitoringService } from "src/services/employee/employeeMonitoringService";

const storeName = "non-reporting-store";

export const useNonReportingStore = defineStore(storeName, () => {
  const fetchDashboard = (formData) =>
    employeeMonitoringService.fetchNonReportingDashboard(formData);

  return { fetchDashboard };
});
