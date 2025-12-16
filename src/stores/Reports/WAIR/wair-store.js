import { defineStore } from "pinia";
import { api } from "src/boot/axios";

let wairStore = "wair-store";

export const useWAIRStore = defineStore(wairStore, () => {
  const getAllData = async (year) => {
    const response = await api.get(`/api/reports/work-accident-report/${year}`);

    const { data } = response;

    if (data?.length > 0) {
      let result = data.map((item, index) => ({
        no: index + 1,
        ...item,
      }));

      return result;
    }

    return [];
  };

  const getWAIR = async (id) => {
    const response = await api.get(
      `/api/reports/work-accident-report/show/${id}`
    );

    return response;
  };

  const deleteWAIR = async (id) => {
    const response = await api.delete(
      `/api/reports/work-accident-report/delete/${id}`
    );

    return response;
  };

  const saveWAIR = async (formData) => {
    const response = await api.post(
      `/api/reports/work-accident-report/save`,
      formData
    );
    return response;
  };

  return {
    getAllData,
    getWAIR,
    deleteWAIR,
    saveWAIR,
  };
});
