import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { requestPrintBlob } from "src/services/print/printService";

const storeName = "position-profiling-store";

export const usePositionStore = defineStore(storeName, () => {
  const savePositions = async (formData) => {
    const response = await api.post(`/api/libraries/position`, formData);
    return response;
  };

  const getAllPositions = async () => {
    const response = await api.get(`/api/libraries/position`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((pos, index) => ({
        no: index + 1,
        ...pos,
      }));

      return result;
    }
    return [];
  };

  const updatePosition = async (formData, id) => {
    const response = await api.patch(`api/libraries/position/${id}`, formData);
    return response;
  };

  const getPosition = async (id) => {
    const response = await api.get(`/api/libraries/position/${id}`);
    return response;
  };

  const printPositionDetails = async (position_id) => {
    return requestPrintBlob({
      url: `/api/tasks/employee-evaluation/print-job-description/${position_id}`,
    });
  };

  const uploadExcelFile = async (formData) => {
    const response = await api.post(
      `/api/libraries/position/upload-positions`,
      formData
    );
    return response;
  };

  return {
    printPositionDetails,
    savePositions,
    getAllPositions,
    updatePosition,
    getPosition,
    uploadExcelFile,
  };
});
