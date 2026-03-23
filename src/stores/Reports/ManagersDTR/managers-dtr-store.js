import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { requestPrintBlob } from "src/services/print/printService";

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
    return requestPrintBlob({
      url: `/api/utility/print/generate-managers-attendance/${formData.empid}/${formData.month}/${formData.year}`,
    });
  };

  const printAll = async (formData) => {
    return requestPrintBlob({
      url: `/api/utility/print/generate-managers-attendance-range/${formData.empid}`,
    });
  };

  const printRange = async (formData) => {
    return requestPrintBlob({
      url: `/api/utility/print/generate-managers-attendance-date-range/${formData.empid}/${formData.start_period}/${formData.end_period}`,
    });
  };

  const fetchExcelData = async (formData) => {
    const response = await api.post(
      `/api/utility/managers-attendance/extract-summary`,
      formData
    );
    return response;
  };
  return { getCutoff, print, printAll, printRange, fetchExcelData };
});
