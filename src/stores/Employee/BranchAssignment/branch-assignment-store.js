import { defineStore } from "pinia";
import { branchAssignmentService } from "src/services/employee/employeeAdminService";

const storeName = "temporary-branch-assignment-store";

export const useBranchAssignmentStore = defineStore(storeName, () => {
  const save = (formData) => branchAssignmentService.save(formData);

  const update = (formData, id) => branchAssignmentService.update(formData, id);

  const get = (id) => branchAssignmentService.fetchDetails(id);

  const deleteData = (id) => branchAssignmentService.deleteItem(id);

  const tagData = (id, end_date) => branchAssignmentService.tagDone(id, end_date);

  const getAll = (type, params) => branchAssignmentService.fetchAll(type, params);

  return {
    get,
    save,
    update,
    getAll,
    tagData,
    deleteData,
  };
});
