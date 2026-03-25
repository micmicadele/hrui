import { defineStore } from "pinia";
import { requestPrintBlob } from "src/services/print/printService";

const storeName = "payroll-adjustment-store";

export const usePayrollAdjStore = defineStore(storeName, () => {
  const extractDetails = async (formData) => {
    return requestPrintBlob({
      method: "post",
      url: `/api/reports/payroll-adjustment/extract`,
      data: formData,
    });
  };
  return { extractDetails };
});
