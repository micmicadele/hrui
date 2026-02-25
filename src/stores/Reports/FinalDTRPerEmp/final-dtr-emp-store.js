import { defineStore } from "pinia";
import { api } from "src/boot/axios";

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
    const response = await api.post(
      `/api/reports/finalized-dtr/print`,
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

  const printAll = async (formData) => {
    if (formData.typeOfDoc == "print") {
      const response = await api.post(
        `/api/reports/finalized-dtr/print-all`,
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
    } else {
      const response = await api.post(
        `/api/reports/finalized-dtr/print-all`,
        formData
      );

      const { data } = response;

      return data;
    }
  };

  const printRange = async (formData) => {
    if (formData.typeOfDoc == "print") {
      const response = await api.post(
        `/api/reports/finalized-dtr/print-range`,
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
    } else {
      const response = await api.post(
        `/api/reports/finalized-dtr/print-range`,
        formData
      );

      const { data } = response;
      return data;
    }
  };
  return { getCutoff, print, printAll, printRange };
});
