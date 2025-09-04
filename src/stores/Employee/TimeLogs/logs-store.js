import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "time-logs-store";

export const useTimeLogsStore = defineStore(storeName, () => {
  const printDTR = async (formData) => {
    let url = `/api/utility/print/generate-daily-time-record-branch/${formData.division}/${formData.pay_freq}/${formData.start_period}/${formData.end_period}/${formData.UserID}`;

    if (formData.type == "emp") {
      url = `/api/utility/print/generate-daily-time-record/${formData.EmpID}/${formData.start_period}/${formData.end_period}/${formData.UserID}`;
    }

    const response = await api.get(url);
    return response;
  };

  return {
    printDTR,
  };
});
