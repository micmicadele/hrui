import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "hr-analytics-store";

export const useAnalyticsStore = defineStore(storeName, () => {
  const getHRAnalytics = async (year) => {
    const response = await api.get(`api/init/dashboard/${year}`);
    return response;
  };
  const getRetentionRate = async (year) => {
    const response = await api.get(`api/init/dashboard/retention/${year}`);
    return response;
  };
  return {
    getHRAnalytics,
    getRetentionRate,
  };
});
