import { api } from "src/boot/axios";

export const dashboardAnalyticsService = {
  fetchAnalytics: (year) => api.get(`api/init/dashboard/${year}`),
  fetchRetentionRate: (year) => api.get(`api/init/dashboard/retention/${year}`),
  fetchEEInformation: (empid) =>
    api.post(`api/init/dashboard/fetch-ee-info`, { EmpID: empid }),
};
