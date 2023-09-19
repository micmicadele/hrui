import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "skip-level-store";
export const useSkipLevelStore = defineStore(storeName, () => {
  const saveSkipLevel = async (formData) => {
    const response = await api.post(`/api/skip-level/save`, formData);
    return response;
  };

  const getAllSkipLevel = async () => {
    const response = await api.get(`/api/skip-level`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((skip, index) => ({
        no: index + 1,
        ...skip,
      }));

      return result;
    }
    return [];
  };

  return {
    getAllSkipLevel,
    saveSkipLevel,
  };
});
