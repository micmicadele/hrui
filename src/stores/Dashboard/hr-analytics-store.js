import { defineStore } from "pinia";
import { dashboardAnalyticsService } from "src/services/dashboard/dashboardAnalyticsService";

const storeName = "hr-analytics-store";

export const useAnalyticsStore = defineStore(storeName, () => {
  const getHRAnalytics = (year) =>
    dashboardAnalyticsService.fetchAnalytics(year);

  const getRetentionRate = (year) =>
    dashboardAnalyticsService.fetchRetentionRate(year);

  const getEEInformation = (empid) =>
    dashboardAnalyticsService.fetchEEInformation(empid);

  const getMyPerformanceComparison = () =>
    dashboardAnalyticsService.fetchMyPerformanceComparison();

  return {
    getHRAnalytics,
    getRetentionRate,
    getEEInformation,
    getMyPerformanceComparison,
  };
});
