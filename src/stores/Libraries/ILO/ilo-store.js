import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "ilo-accident-type-profiling-store";

export const useAccidentTypeStore = defineStore(storeName, () => {
  const saveAccidentType = async (formData) => {
    const response = await api.post(`/api/libraries/accident-type`, formData);
    return response;
  };

  const getAllAccidentType = async () => {
    const response = await api.get(`/api/libraries/accident-type`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((AccidentType, index) => ({
        no: index + 1,
        ...AccidentType,
      }));

      return result;
    }
    return [];
  };

  const updateAccidentType = async (formData, id) => {
    const response = await api.patch(
      `api/libraries/accident-type/${id}`,
      formData
    );
    return response;
  };

  const getAccidentType = async (id) => {
    const response = await api.get(`/api/libraries/accident-type/${id}`);
    return response;
  };

  const deleteAccidentType = async (id) => {
    const response = await api.delete(`/api/libraries/accident-type/${id}`);

    return response;
  };

  return {
    deleteAccidentType,
    saveAccidentType,
    getAllAccidentType,
    updateAccidentType,
    getAccidentType,
  };
});
