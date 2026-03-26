import { defineStore } from "pinia";
import {
  fetchManagersDtrCutoffs,
  fetchManagersDtrSummary,
  printAllManagersDtr,
  printManagersDtrDetail,
  printManagersDtrRange,
} from "src/services/reports/finalizedDtrReportService";

const storeName = "managers-dtr";

export const useManagersDTRStore = defineStore(storeName, () => {
  const getCutoff = async (empid) => fetchManagersDtrCutoffs(empid);

  const print = async (formData) => printManagersDtrDetail(formData);

  const printAll = async (formData) => printAllManagersDtr(formData);

  const printRange = async (formData) => printManagersDtrRange(formData);

  const fetchExcelData = async (formData) => fetchManagersDtrSummary(formData);

  return { getCutoff, print, printAll, printRange, fetchExcelData };
});
