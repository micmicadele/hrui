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

  const printAttendance = async (formData) => {
    const response = await api.get(
      `/api/utility/print/generate-attendance/${formData.month}/${formData.year}/${formData.division}/${formData.pay_freq}`
    );
    return response;
  };

  const printMonthlies = async (formData) => {
    const response = await api.get(
      `/api/utility/print/generate-attendance/${formData.pay_month}/${formData.pay_year}/${formData.division}/Monthly`
    );
    return response;
  };

  const printSemi = async (formData) => {
    const response = await api.get(
      `/api/utility/print/generate-attendance/${formData.pay_month}/${formData.pay_year}/${formData.division}/Semi-Monthly`
    );
    return response;
  };

  const printTMANEReport = async (formData) => {
    const response = await api.get(
      `/api/utility/dtr/print-tmane-report/${formData.pay_month}/${formData.pay_year}/${formData.UserID}`
    );
    return response;
  };
  return {
    extractDTR,
    getCutoffs,
    printMonthlies,
    printSemi,
    printAttendance,
    printTMANEReport,
  };
});
