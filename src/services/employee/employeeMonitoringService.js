import { api } from "src/boot/axios";

export const employeeMonitoringService = {
  fetchNonReportingDashboard: async (formData) => {
    const response = await api.post(
      `/api/employee/non-reporting/dashboard`,
      formData,
    );

    return response.data ?? [];
  },
};
