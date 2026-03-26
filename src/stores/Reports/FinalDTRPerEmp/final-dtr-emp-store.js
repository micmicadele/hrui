import { defineStore } from "pinia";
import {
  fetchFinalizedDtrCutoffs,
  printAllFinalizedDtr,
  printFinalizedDtrDetail,
  printFinalizedDtrRange,
} from "src/services/reports/finalizedDtrReportService";

const storeName = "finalized-dtr-store";

export const useFinalizedDTRStore = defineStore(storeName, () => {
  const getCutoff = async (particulars, type) =>
    fetchFinalizedDtrCutoffs({ particulars, type });

  const print = async (formData) => printFinalizedDtrDetail(formData);

  const printAll = async (formData) => printAllFinalizedDtr(formData);

  const printRange = async (formData) => printFinalizedDtrRange(formData);

  return { getCutoff, print, printAll, printRange };
});
