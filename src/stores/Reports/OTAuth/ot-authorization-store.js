import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "overtime-authorization-store";

export const useOvertimeAuthorizationStore = defineStore(storeName, () => {
  const printOvertime = async (parameters) => {
    const response = await api.get(
      `/api/reports/overtime-authorization/print/${parameters}`
    );

    return response;
  };
  return { printOvertime };
});
