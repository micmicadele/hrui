import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "trainor-profiling-store";

export const useTrainorStore = defineStore(storeName, () => {
  const saveTrainors = async (formData) => {
    const response = await api.post(`/api/libraries/trainors`, formData);
    return response;
  };

  const getAllTrainors = async () => {
    const response = await api.get(`/api/libraries/trainors`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((dt, index) => ({
        no: index + 1,
        ...dt,
      }));

      return result;
    }
    return [];
  };

  const updateTrainor = async (formData, id) => {
    const response = await api.patch(`api/libraries/trainors/${id}`, formData);
    return response;
  };

  const getTrainor = async (id) => {
    const response = await api.get(`/api/libraries/trainors/${id}`);
    return response;
  };

  return {
    saveTrainors,
    getAllTrainors,
    updateTrainor,
    getTrainor,
  };
});
