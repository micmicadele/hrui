import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "payroll-adjustment-store";

export const usePayrollAdjStore = defineStore(storeName, () => {
  const extractDetails = async (formData) => {
    const response = await api.post(
      `/api/reports/payroll-adjustment/extract`,
      formData,
      {
        responseType: "blob",
        headers: {
          Accept: "application/pdf",
        },
      }
    );

    const { data } = response;

    const blob = new Blob([data], { type: "application/pdf" });
    const url = window.URL.createObjectURL(blob);

    return url;
  };
  return { extractDetails };
});
