import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "info-extractor-store";

export const useInfoExtractor = defineStore(storeName, () => {
  const getDashboardInfo = async () => {
    const response = await api.get(
      `/api/reports/employee-information-extractor`
    );
    const { data } = response;

    return data;
  };

  const getInformation = async (formData) => {
    const response = await api.post(
      `/api/reports/employee-information-extractor`,
      formData
    );

    return response;
  };
  return { getDashboardInfo, getInformation };
});
