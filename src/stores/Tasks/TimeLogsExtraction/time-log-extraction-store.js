import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { useUtilityStore } from "src/stores/Utilities/utility-store";
const utilityStore = useUtilityStore();
const storeName = "time-log-extraction-store";
export const useTLExtractStore = defineStore(storeName, () => {
  const extract = async ($brcode, $dateFrom, $dateTo) => {
    // console.log([$brcode, $dateFrom, $dateTo]);

    const response = await api.post(
      `/api/tasks/time-logs-extraction/extract/${$brcode}/${$dateFrom}/${$dateTo}`
    );
    return response;
  };
  return { extract };
});
