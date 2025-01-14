import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "sss-profiling-store";

export const useSSSStore = defineStore(storeName, () => {
  const getAllSSS = async (type) => {
    const response = await api.get(`/api/libraries/sss/${type}`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((sss, index) => ({
        no: index + 1,
        ...sss,
      }));

      return result;
    }
    return [];
  };

  const updateSSS = async (formData) => {
    const response = await api.post(`api/libraries/sss`, formData);
    return response;
  };

  return {
    getAllSSS,
    updateSSS,
  };
});
