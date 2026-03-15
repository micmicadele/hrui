import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "non-reporting-store";

export const useNonReportingStore = defineStore(storeName, () => {
  return {};
});
