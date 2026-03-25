import { defineStore } from "pinia";
import { createLibraryCrudService } from "src/services/library/libraryCrudService";

const storeName = "payco-profiling-store";
const payingCompanyService = createLibraryCrudService({
  resourcePath: "paying-company",
});

export const usePayCoStore = defineStore(storeName, () => {
  const savePayCo = (formData) => payingCompanyService.save(formData);

  const getAllPayCo = () => payingCompanyService.fetchList();

  const updatePayCo = (formData, id) =>
    payingCompanyService.update(formData, id);

  const getPayCo = (id) => payingCompanyService.fetchOne(id);

  return {
    savePayCo,
    getAllPayCo,
    updatePayCo,
    getPayCo,
  };
});
