import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { requestPrintBlob } from "src/services/print/printService";

const storeName = "time-record-adjustment-store";

export const useTimeRecordAdjustmentStore = defineStore(storeName, () => {
  const extractDetails = async (formData) => {
    const response = await api.post(
      `/api/reports/time-adjustment/extract`,
      formData
    );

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

  const fetchLogs = async (formData) => {
    const response = await api.post(
      `/api/reports/time-adjustment/fetch-logs`,
      formData
    );

    const { data } = response;

    return data;
  };

  const deleteFiling = async (formData) => {
    const response = await api.post(
      `/api/reports/time-adjustment/delete`,
      formData
    );

    const { data } = response;

    return data;
  };

  const saveAdjustment = async (formData) => {
    const response = await api.post(
      `/api/reports/time-adjustment/save`,
      formData
    );

    return response;
  };

  const printAdjustment = async (formData) => {
    return requestPrintBlob({
      method: "post",
      url: `/api/reports/time-adjustment/print`,
      data: formData,
    });
  };
  return {
    extractDetails,
    printAdjustment,
    fetchLogs,
    deleteFiling,
    saveAdjustment,
  };
});
