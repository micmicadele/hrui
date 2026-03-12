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

  const printHealthDec = async (formData) => {
    const response = await api.post(
      `/api/reports/health-declaration/print`,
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
  return { extractDetails, printHealthDec };
});
