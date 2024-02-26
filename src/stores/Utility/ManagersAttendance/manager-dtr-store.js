import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "manager-attendance-store";

export const useManagerAttendance = defineStore(storeName, () => {
  const extractDTR = async (formData) => {
    const response = await api.post(
      `/api/utility/dtr/finalizeManagersAttendance`,
      formData
    );
    return response;
  };

  const getDetails = async (year) => {
    const response = await api.get(`/api/utility/dtr/yearlySummary/${year}`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((summ, index) => ({
        no: index + 1,
        ...summ,
      }));

      return result;
    }
    return [];
  };

  const getCutoffs = async (year) => {
    const response = await api.get(`/api/utility/dtr/manager/cutoffs/${year}`);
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
    getDetails,
    getCutoffs,
  };
});
