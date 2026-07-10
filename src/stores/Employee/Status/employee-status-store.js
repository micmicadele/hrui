import { defineStore } from "pinia";
import { ref } from "vue";
import { employeeStatusService } from "src/services/employee/employeeAdminService";

const storeName = "employee";

export const useEmployeeStatusStore = defineStore(storeName, () => {
  const getEmployees = (year, month) =>
    employeeStatusService.fetchEmployees(year, month);

  const getEmployeeStatus = (id) => employeeStatusService.fetchDetails(id);

  const saveEmployeeStatus = (formData) => employeeStatusService.save(formData);

  const cancelEncodedStatus = (id) => employeeStatusService.cancel(id);

  return {
    getEmployees,
    getEmployeeStatus,
    cancelEncodedStatus,
    saveEmployeeStatus,
  };
});
