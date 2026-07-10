import { defineStore } from "pinia";
import { createLibraryCrudService } from "src/services/library/libraryCrudService";

const storeName = "department-profiling-store";
const departmentService = createLibraryCrudService({
  resourcePath: "department",
});

export const useDepartmentStore = defineStore(storeName, () => {
  const saveDepartment = (formData) => departmentService.save(formData);

  const getAllDepartments = () => departmentService.fetchList();

  const updateDepartment = (formData, id) =>
    departmentService.update(formData, id);

  const getDepartment = (id) => departmentService.fetchOne(id);

  return {
    saveDepartment,
    getAllDepartments,
    updateDepartment,
    getDepartment,
  };
});
