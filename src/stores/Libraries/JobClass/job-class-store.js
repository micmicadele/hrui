import { defineStore } from "pinia";
import { createLibraryCrudService } from "src/services/library/libraryCrudService";

const storeName = "job-class-profiling-store";
const jobClassService = createLibraryCrudService({
  resourcePath: "job-class",
});

export const useJobClassStore = defineStore(storeName, () => {
  const saveJobClass = (formData) => jobClassService.save(formData);

  const getAllJobClass = () => jobClassService.fetchList();

  const getJobClass = (id) => jobClassService.fetchOne(id);

  return {
    saveJobClass,
    getAllJobClass,
    getJobClass,
  };
});
