import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "ape-store";

export const useAPEStore = defineStore(storeName, () => {
  const saveAPE = async (formData) => {
    const response = await api.post(`/api/APE/save`, formData);
    return response;
  };

  const updateAPE = async (formData, id) => {
    const response = await api.patch(`api/APE/update/${id}`, formData);
    return response;
  };

  const getAPEDetails = async (id) => {
    const response = await api.get(`/api/APE/${id}`);
    return response;
  };

  const printAPE = async (id) => {
    const response = await api.get(`/api/APE/print/${id}`);
    return response;
  };

  const getAllAPE = async () => {
    const response = await api.get(`/api/APE`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((APE, index) => ({
        no: index + 1,
        ...APE,
      }));

      return result;
    }
    return [];
  };

  const getAPEByRequestor = async (id) => {
    const response = await api.get(`/api/APE/requestor/${id}`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((APE, index) => ({
        no: index + 1,
        ...APE,
      }));

      return result;
    }
    return [];
  };

  const generateExcel = async (formData) => {
    const response = await api.post(`/api/APE/generate`, formData);
    return response;
  };

  return {
    saveAPE,
    getAllAPE,
    updateAPE,
    getAPEDetails,
    printAPE,
    getAPEByRequestor,
    generateExcel,
  };
});
