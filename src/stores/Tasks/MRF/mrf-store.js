import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "mrf-store";

export const useMRFStore = defineStore(storeName, () => {
  const saveMRF = async (formData) => {
    const response = await api.post(`/api/mrf/save`, formData);
    return response;
  };

  const updateMRF = async (formData, id) => {
    const response = await api.patch(`api/mrf/update/${id}`, formData);
    return response;
  };

  const approveMRF = async (id) => {
    const response = await api.get(`api/mrf/approve/${id}`);
    return response;
  };

  const getMRFDetails = async (id) => {
    const response = await api.get(`/api/mrf/${id}`);
    return response;
  };

  const printMRF = async (id) => {
    const response = await api.get(`/api/mrf/print/${id}`);
    return response;
  };

  const getAllMRF = async () => {
    const response = await api.get(`/api/mrf`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((mrf, index) => ({
        no: index + 1,
        ...mrf,
      }));

      return result;
    }
    return [];
  };

  const getMRFByRequestor = async (id) => {
    const response = await api.get(`/api/mrf/requestor/${id}`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((mrf, index) => ({
        no: index + 1,
        ...mrf,
      }));

      return result;
    }
    return [];
  };

  const generateExcel = async (formData) => {
    if (formData.type == "Applicants") {
      const response = await api.post(`/api/mrf/generate`, formData);
      return response;
    } else {
      const response = await api.get(`/api/mrf/extractPositions`);
      return response;
    }
  };

  return {
    saveMRF,
    getAllMRF,
    updateMRF,
    getMRFDetails,
    printMRF,
    getMRFByRequestor,
    generateExcel,
    approveMRF,
  };
});
