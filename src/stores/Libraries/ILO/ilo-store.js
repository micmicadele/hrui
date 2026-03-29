import { defineStore } from "pinia";
import { createLibraryCrudService } from "src/services/library/libraryCrudService";

const storeName = "ilo-accident-type-profiling-store";
const accidentTypeService = createLibraryCrudService({
  resourcePath: "accident-type",
});

export const useAccidentTypeStore = defineStore(storeName, () => {
  const saveAccidentType = (formData) => accidentTypeService.save(formData);

  const getAllAccidentType = () => accidentTypeService.fetchList();

  const updateAccidentType = (formData, id) =>
    accidentTypeService.update(formData, id);

  const getAccidentType = (id) => accidentTypeService.fetchOne(id);

  const deleteAccidentType = (id) => accidentTypeService.remove(id);

  return {
    deleteAccidentType,
    saveAccidentType,
    getAllAccidentType,
    updateAccidentType,
    getAccidentType,
  };
});
