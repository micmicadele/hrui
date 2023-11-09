import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "cfd-store";
export const useCFDStore = defineStore(storeName, () => {
  const getAllCFD = async () => {
    const response = await api.get(`/api/cfd`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((COE, index) => ({
        no: index + 1,
        ...COE,
      }));

      return result;
    }
    return [];
  };

  const getCFDByRequestor = async (id) => {
    const response = await api.get(`/api/cfd/requestor/${id}`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((COE, index) => ({
        no: index + 1,

        ...COE,
      }));

      return result;
    }
    return [];
  };

  const approveCFD = async (formData, id) => {
    const response = await api.patch(`api/cfd/approve/${id}`, formData);
    return response;
  };

  const saveCFD = async (formData) => {
    const response = await api.post(`api/cfd/save`, formData);
    return response;
  };

  return {
    getAllCFD,
    getCFDByRequestor,
    approveCFD,
    saveCFD,
  };
});
