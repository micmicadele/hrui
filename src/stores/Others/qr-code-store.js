import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "qr-code-store";

export const useQrCodeStore = defineStore(storeName, () => {
  const generateQrCode = async (formData) => {
    const response = await api.post(`api/qr-code/generate`, formData);
    return response;
  };

  const getEmpData = async (empid) => {
    const response = await api.get(`api/qr-code/emp/${empid}`);
    return response;
  };

  return {
    generateQrCode,
    getEmpData,
  };
});
