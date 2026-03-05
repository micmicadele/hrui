import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "payroll-adjustment-store";

export const usePayrollAdjStore = defineStore(storeName, () => {
  const extractDetails = async (formData) => {
    const response = await api.post(
      `/api/reports/payroll-adjustment/extract`,
      formData
    );

    return response;
  };
  return { extractDetails };
});
