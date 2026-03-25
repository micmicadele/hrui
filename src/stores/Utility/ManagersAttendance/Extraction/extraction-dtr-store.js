import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { requestPrintBlob } from "src/services/print/printService";

const storeName = "extraction-dtr-fetching-store";

export const useExtractDtrFetch = defineStore(storeName, () => {
  const extractDtr = async (formData) => {
    const response = await api.post(
      `/api/utility/managers-attendance/calculate`,
      formData
    );
    const { data } = response;

    if (data.raw.length > 0) {
      const result = data.raw.map((dt) => ({
        ...dt,
        pml: dt.pl + dt.ml,
      }));

      return { rows: result, summary: data.summary };
    }
    return { rows: [], summary: [] };
  };

  const printAttendance = async (formData) => {
    return requestPrintBlob({
      url: `/api/utility/print/generate-managers-attendance/${formData.EmpID}/${formData.month}/${formData.year}`,
    });
  };

  return {
    extractDtr,
    printAttendance,
  };
});
