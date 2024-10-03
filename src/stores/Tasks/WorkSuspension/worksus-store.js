import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "work-suspension-store";

export const useWorkSusStore = defineStore(storeName, () => {
  const saveWorkSus = async (formData) => {
    const response = await api.post(
      `/api/tasks/work-suspension/save`,
      formData
    );
    return response;
  };

  const getAllWorkSus = async (year) => {
    const response = await api.get(`/api/tasks/work-suspension/${year}`);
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

  const getWorkSus = async (id) => {
    const response = await api.get(
      `/api/tasks/work-suspension/get-details/${id}`
    );
    return response;
  };

  const removeWorkSus = async (id, UserID) => {
    const response = await api.delete(
      `/api/tasks/work-suspension/delete/${id}/${UserID}`
    );

    return response;
  };

  return {
    saveWorkSus,
    getAllWorkSus,
    getWorkSus,
    removeWorkSus,
  };
});
