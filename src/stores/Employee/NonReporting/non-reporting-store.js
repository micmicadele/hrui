import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "non-reporting-store";

export const useNonReportingStore = defineStore(storeName, () => {
  const fetchDashboard = async (formData) => {
    const response = await api.post(
      `/api/employee/non-reporting/dashboard`,
      formData
    );
    return response;
  };
  return { fetchDashboard };
});
