import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "finalized-dtr-store";

export const useFinalizedDTRStore = defineStore(storeName, () => {
  const getCutoff = async (empid) => {
    const response = await api.get(
      `/api/reports/finalized-dtr/get-cutoff/${empid}`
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

  const print = async (formData) => {
    const response = await api.get(
      `/api/reports/finalized-dtr/print/${formData.empid}/${formData.month}/${formData.year}`
    );
    return response;
  };

  const printAll = async (formData) => {
    const response = await api.get(
      `/api/reports/finalized-dtr/print-all/${formData.empid}`
    );
    return response;
  };

  const printRange = async (formData) => {
    const response = await api.get(
      `/api/reports/finalized-dtr/print-range/${formData.empid}/${formData.start_period}/${formData.end_period}`
    );
    return response;
  };
  return { getCutoff, print, printAll, printRange };
});
