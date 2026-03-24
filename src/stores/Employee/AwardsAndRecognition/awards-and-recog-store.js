import { defineStore } from "pinia";
import { employeeHistoryService } from "src/services/employee/employeeHistoryService";

const storeName = "awards-and-recognition";

export const useAwardsAndRecogStore = defineStore(storeName, () => {
  const getAwardsAndRecognition = (employeeId) =>
    employeeHistoryService.fetchAwardsAndRecognition(employeeId);

  const saveAwardsAndRecognition = (formData) =>
    employeeHistoryService.saveAwardAndRecognition(formData);

  const deleteAwardsAndRecognition = (id, userId) =>
    employeeHistoryService.deleteAwardAndRecognition(id, userId);

  return {
    getAwardsAndRecognition,
    saveAwardsAndRecognition,
    deleteAwardsAndRecognition,
  };
});
