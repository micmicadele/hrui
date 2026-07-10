import { defineStore } from "pinia";
import { createLibraryCrudService } from "src/services/library/libraryCrudService";

const storeName = "division-profiling-store";
const divisionService = createLibraryCrudService({
  resourcePath: "division",
});

export const useDivisionStore = defineStore(storeName, () => {
  const saveDivision = (formData) => divisionService.save(formData);

  const getAllDivision = () => divisionService.fetchList();

  const getDivision = (id) => divisionService.fetchOne(id);

  return {
    saveDivision,
    getAllDivision,
    getDivision,
  };
});
