import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "managers-dtr";

export const useManagersDTRStore = defineStore(storeName, () => {
  const getCutoff = async (empid) => {
    const response = await api.get(
      `/api/utility/managers-attendance/get-cutoff/${empid}`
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
      `/api/utility/print/generate-managers-attendance/${formData.empid}/${formData.month}/${formData.year}`
    );
    return response;
  };

  const printAll = async (formData) => {
    const response = await api.get(
      `/api/utility/print/generate-managers-attendance-range/${formData.empid}`
    );
    return response;
  };

  const printRange = async (formData) => {
    const response = await api.get(
      `/api/utility/print/generate-managers-attendance-date-range/${formData.empid}/${formData.start_period}/${formData.end_period}`
    );
    return response;
  };

  const fetchExcelData = async (formData) => {
    const response = await api.get(
      `/api/utility/managers-attendance/extract-summary/${formData.month}/${formData.year}`
    );
    return response;
  };
  return { getCutoff, print, printAll, printRange, fetchExcelData };
});
