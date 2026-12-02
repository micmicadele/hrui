import { defineStore } from "pinia";
import { proRateService } from "src/services/employee/employeeCompensationService";

const storeName = "proRate";

export const useProRateStore = defineStore(storeName, () => {
  const printReport = (formData, type) =>
    proRateService.printReport(formData, type);

  const fetchData = (formData, type) =>
    proRateService.fetchData(formData, type);

  const submitForm = (formData, type) =>
    proRateService.submitForm(formData, type);

  return { fetchData, submitForm, printReport };
});
