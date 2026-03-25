import { defineStore } from "pinia";
import { createYearlyTaskCrudService } from "src/services/tasks/yearlyTaskCrudService";

const storeName = "work-suspension-store";

export const useWorkSusStore = defineStore(storeName, () => {
  const yearlyTaskService = createYearlyTaskCrudService({
    taskPath: "work-suspension",
  });

  return {
    saveWorkSus: yearlyTaskService.save,
    getAllWorkSus: yearlyTaskService.fetchList,
    getWorkSus: yearlyTaskService.fetchDetails,
    removeWorkSus: yearlyTaskService.deleteItem,
  };
});
