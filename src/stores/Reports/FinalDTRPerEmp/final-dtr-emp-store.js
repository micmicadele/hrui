import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { requestPrintBlob } from "src/services/print/printService";
import {
  buildFinalizedDtrAllRows,
  buildFinalizedDtrRangeRows,
} from "src/services/reports/finalizedDtrExportService";

const storeName = "finalized-dtr-store";

export const useFinalizedDTRStore = defineStore(storeName, () => {
  const getCutoff = async (particulars, type) => {
    const response = await api.post(`/api/reports/finalized-dtr/get-cutoff`, {
      particulars: particulars,
      type: type,
    });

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
      method: "post",
      url: `/api/reports/finalized-dtr/print`,
      data: formData,
    });
  };

  const printAll = async (formData) => {
    if (formData.typeOfDoc == "print") {
      return requestPrintBlob({
        method: "post",
        url: `/api/reports/finalized-dtr/print-all`,
        data: formData,
      });
    } else {
      const response = await api.post(
        `/api/reports/finalized-dtr/print-all`,
        formData
      );

      return buildFinalizedDtrAllRows(response.data);
    }
  };

  const printRange = async (formData) => {
    if (formData.typeOfDoc == "print") {
      return requestPrintBlob({
        method: "post",
        url: `/api/reports/finalized-dtr/print-range`,
        data: formData,
      });
    } else {
      const response = await api.post(
        `/api/reports/finalized-dtr/print-range`,
        formData
      );

      return buildFinalizedDtrRangeRows(response.data);
    }
  };
  return { getCutoff, print, printAll, printRange };
});
