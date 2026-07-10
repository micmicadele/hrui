import { defineStore } from "pinia";
import { requestPrintBlob } from "src/services/print/printService";

const storeName = "time-logs-store";

export const useTimeLogsStore = defineStore(storeName, () => {
  const printDTR = async (formData) => {
    let url = `/api/utility/print/generate-daily-time-record-branch`;

    if (formData.type == "emp") {
      url = `/api/utility/print/generate-daily-time-record`;
    }

    return requestPrintBlob({
      method: "post",
      url,
      data: formData,
    });
  };

  return {
    printDTR,
  };
});
