import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "payco-profiling-store";

export const usePayCoStore = defineStore(storeName, () => {
  const savePayCo = async (formData) => {
    const response = await api.post(`/api/libraries/paying-company`, formData);
    return response;
  };

  const getAllPayCo = async () => {
    const response = await api.get(`/api/libraries/paying-company`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((payco, index) => ({
        no: index + 1,
        ...payco,
      }));

      return result;
    }
    return [];
  };

  const updatePayCo = async (formData, id) => {
    const response = await api.patch(
      `api/libraries/paying-company/${id}`,
      formData
    );
    return response;
  };

  const getPayCo = async (id) => {
    const response = await api.get(`/api/libraries/paying-company/${id}`);
    return response;
  };

  return {
    savePayCo,
    getAllPayCo,
    updatePayCo,
    getPayCo,
  };
});
