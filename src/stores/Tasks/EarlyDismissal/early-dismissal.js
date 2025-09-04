import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "early-dismissal-store";

export const useEarlyDismissalStore = defineStore(storeName, () => {
  const saveEarlyDismissal = async (formData) => {
    const response = await api.post(
      `/api/tasks/early-dismissal/save`,
      formData
    );
    return response;
  };

  const getAllEarlyDismissal = async (year) => {
    const response = await api.get(`/api/tasks/early-dismissal/${year}`);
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

  const getEarlyDismissal = async (id) => {
    const response = await api.get(
      `/api/tasks/early-dismissal/get-details/${id}`
    );
    return response;
  };

  const removeEarlyDismissal = async (id, UserID) => {
    const response = await api.delete(
      `/api/tasks/early-dismissal/delete/${id}/${UserID}`
    );

    return response;
  };

  return {
    saveEarlyDismissal,
    getAllEarlyDismissal,
    getEarlyDismissal,
    removeEarlyDismissal,
  };
});
