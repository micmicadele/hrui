import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "AL-profiling-store";

export const useALStore = defineStore(storeName, () => {
  const saveALs = async (formData) => {
    const response = await api.post(
      `/api/tasks/acknowledgement-letter`,
      formData
    );
    return response;
  };

  const getAllALs = async () => {
    const response = await api.get(`/api/tasks/acknowledgement-letter`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((AL, index) => ({
        no: index + 1,
        ...AL,
      }));

      return result;
    }
    return [];
  };

  const updateAL = async (formData, id) => {
    const response = await api.patch(
      `api/tasks/acknowledgement-letter/${id}`,
      formData
    );
    return response;
  };

  const getAL = async (id) => {
    const response = await api.get(`/api/tasks/acknowledgement-letter/${id}`);
    return response;
  };

  return {
    saveALs,
    getAllALs,
    updateAL,
    getAL,
  };
});
