import { defineStore } from "pinia";
import { api } from "src/boot/axios";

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

  const printAdjustment = async (formData) => {
    const response = await api.post(
      `/api/reports/time-adjustment/print`,
      formData,
      {
        responseType: "blob",
        headers: {
          Accept: "application/pdf",
        },
      }
    );

    const { data } = response;

    const blob = new Blob([data], { type: "application/pdf" });
    const url = window.URL.createObjectURL(blob);

    return url;
  };
  return { extractDetails, printAdjustment };
});
