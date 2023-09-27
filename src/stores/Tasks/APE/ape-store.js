import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "ape-store";

export const useAPEStore = defineStore(storeName, () => {
  const saveAPE = async (formData) => {
    const response = await api.post(`/api/annual-physical-exam/save`, formData);
    return response;
  };

  const updateAPE = async (formData, id) => {
    const response = await api.patch(
      `api/annual-physical-exam/update/${id}`,
      formData
    );
    return response;
  };

  const tagAPEasDone = async (id) => {
    const response = await api.patch(`api/annual-physical-exam/tag/${id}`);
    return response;
  };

  const getAPEDetails = async (id) => {
    const response = await api.get(`/api/annual-physical-exam/show/${id}`);
    return response;
  };

  const getAllAPE = async () => {
    const response = await api.get(`/api/annual-physical-exam`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((APE, index) => ({
        no: index + 1,
        ...APE,
      }));

      return result;
    }
    return [];
  };

  return {
    saveAPE,
    getAllAPE,
    updateAPE,
    getAPEDetails,
    tagAPEasDone,
  };
});
