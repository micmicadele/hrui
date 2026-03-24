import { defineStore } from "pinia";
import { createLibraryCrudService } from "src/services/library/libraryCrudService";

const storeName = "trainor-profiling-store";
const trainorService = createLibraryCrudService({
  resourcePath: "trainors",
});

export const useTrainorStore = defineStore(storeName, () => {
  const saveTrainors = (formData) => trainorService.save(formData);

  const getAllTrainors = () => trainorService.fetchList();

  const updateTrainor = (formData, id) => trainorService.update(formData, id);

  const getTrainor = (id) => trainorService.fetchOne(id);

  return {
    saveTrainors,
    getAllTrainors,
    updateTrainor,
    getTrainor,
  };
});
