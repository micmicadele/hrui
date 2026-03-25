import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { requestPrintBlob } from "src/services/print/printService";

const storeName = "health-delcaration-extractor-store";

export const useHealthDecStore = defineStore(storeName, () => {
  const extractDetails = async (formData) => {
    const response = await api.post(
      `/api/reports/health-declaration/extract`,
      formData
    );

    return response;
  };

  const printHealthDec = async (formData) => {
    return requestPrintBlob({
      method: "post",
      url: `/api/reports/health-declaration/print`,
      data: formData,
    });
  };
  return { extractDetails, printHealthDec };
});
