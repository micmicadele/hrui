import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "summary-of-attendance-profiling-store";

export const useAttendanceStore = defineStore(storeName, () => {
  const extractDTR = async (formData) => {
    const response = await api.post(`/api/utility/dtr/finalize`, formData);
    return response;
  };

  const getCutoffs = async (year) => {
    const response = await api.get(`/api/utility/dtr/cutoff/${year}`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((cutoffs, index) => ({
        no: index + 1,
        ...cutoffs,
      }));

      return result;
    }
    return [];
  };

  return {
    extractDTR,
    getCutoffs,
  };
});
