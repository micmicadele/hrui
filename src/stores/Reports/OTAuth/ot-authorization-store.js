import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { requestPrintBlob } from "src/services/print/printService";

const storeName = "overtime-authorization-store";

export const useOvertimeAuthorizationStore = defineStore(storeName, () => {
  const printOvertime = async (parameters) => {
    return requestPrintBlob({
      url: `/api/reports/overtime-authorization/print/${parameters}`,
    });
  };

  const extractOvertime = async (parameters) => {
    const response = await api.get(
      `/api/reports/overtime-authorization/extract/${parameters}`
    );

    return response;
  };
  return { printOvertime, extractOvertime };
});
