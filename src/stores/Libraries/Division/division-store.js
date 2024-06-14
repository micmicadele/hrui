import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "division-profiling-store";

export const useDivisionStore = defineStore(storeName, () => {
  const saveDivision = async (formData) => {
    const response = await api.post(`/api/libraries/division`, formData);
    return response;
  };

  const getAllDivision = async () => {
    const response = await api.get(`/api/libraries/division`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((div, index) => ({
        no: index + 1,
        ...div,
      }));

      return result;
    }
    return [];
  };

  const updateDivision = async (formData, id) => {
    const response = await api.patch(`api/libraries/division/${id}`, formData);
    return response;
  };

  const getDivision = async (id) => {
    const response = await api.get(`/api/libraries/division/${id}`);
    return response;
  };

  return {
    saveDivision,
    getAllDivision,
    updateDivision,
    getDivision,
  };
});
