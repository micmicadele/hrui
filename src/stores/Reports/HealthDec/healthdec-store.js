import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "health-delcaration-extractor-store";

export const useHealthDecStore = defineStore(storeName, () => {
  const extractDetails = async (formData) => {
    const response = await api.post(
      `/api/reports/health-declaration/extract`,
      formData
    );

    return response;
  };
  return { extractDetails };
});
