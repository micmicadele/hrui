import { defineStore } from "pinia";
import { createLibraryCrudService } from "src/services/library/libraryCrudService";

const storeName = "sss-profiling-store";
const sssService = createLibraryCrudService({
  resourcePath: "sss",
});

export const useSSSStore = defineStore(storeName, () => {
  const getAllSSS = (type) => sssService.fetchListFromPath(`/api/libraries/sss/${type}`);

  const updateSSS = (formData) => sssService.save(formData);

  return {
    getAllSSS,
    updateSSS,
  };
});
