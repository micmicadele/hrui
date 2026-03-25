import { defineStore } from "pinia";
import { createYearlyTaskCrudService } from "src/services/tasks/yearlyTaskCrudService";

const storeName = "early-dismissal-store";

export const useEarlyDismissalStore = defineStore(storeName, () => {
  const yearlyTaskService = createYearlyTaskCrudService({
    taskPath: "early-dismissal",
  });

  return {
    saveEarlyDismissal: yearlyTaskService.save,
    getAllEarlyDismissal: yearlyTaskService.fetchList,
    getEarlyDismissal: yearlyTaskService.fetchDetails,
    removeEarlyDismissal: yearlyTaskService.deleteItem,
  };
});
