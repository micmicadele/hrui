import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "contractuals-profiling-store";

export const useContractualsStore = defineStore(storeName, () => {
  const getAllContractuals = async () => {
    const response = await api.get("/api/libraries/contractuals");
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

  const saveData = async (formData) => {
    const response = await api.post(`/api/libraries/contractuals`, formData);
    return response;
  };

  const getData = async (id) => {
    const response = await api.get(`/api/libraries/contractuals/${id}`);
    return response;
  };

  const tagAsInactive = async (id) => {
    const response = await api.patch(
      `/api/libraries/contractuals/change-status/${id}`
    );
    return response;
  };

  return {
    getAllContractuals,
    tagAsInactive,
    saveData,
    getData,
  };
});
