import { api } from "src/boot/axios";
import { SessionStorage } from "quasar";

export const dashboardAnalyticsService = {
  fetchAnalytics: (year) => api.get(`api/init/dashboard/${year}`),
  fetchRetentionRate: (year) => api.get(`api/init/dashboard/retention/${year}`),
  fetchEEInformation: (empid) =>
    api.post(`api/init/dashboard/fetch-ee-info`, { EmpID: empid }),
  fetchMyPerformanceComparison: () =>
    api.get(`api/dashboard/my-performance-comparison`, {
      headers: {
        "X-Employee-ID": SessionStorage.getItem("auth-store"),
      },
    }),
};
