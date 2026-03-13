import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "time-logs-store";

export const useTimeLogsStore = defineStore(storeName, () => {
  const printDTR = async (formData) => {
    let url = `/api/utility/print/generate-daily-time-record-branch`;

    if (formData.type == "emp") {
      url = `/api/utility/print/generate-daily-time-record`;
    }

    const response = await api.post(url, formData, {
      responseType: "blob",
      headers: {
        Accept: "application/pdf",
      },
    });
    const { data } = response;

    const blob = new Blob([data], { type: "application/pdf" });
    const printURL = window.URL.createObjectURL(blob);

    return printURL;
  };

  return {
    printDTR,
  };
});
