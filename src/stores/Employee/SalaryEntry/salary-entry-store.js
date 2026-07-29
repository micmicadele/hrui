import { defineStore } from "pinia";
import { salaryEntryService } from "src/services/employee/employeeCompensationService";

const storeName = "salary-entry";

export const useSalaryEntryStore = defineStore(storeName, () => {
  const getEmployees = () => salaryEntryService.fetchEmployees();

  const getSalaryInfo = (EmpID) => salaryEntryService.fetchSalaryInfo(EmpID);

  const getEmployeeSalaryInfo = (EmpID) =>
    salaryEntryService.fetchEditableSalaryInfo(EmpID);

  const saveSalary = (formData, EmpID) =>
    salaryEntryService.saveSalary(formData, EmpID);

  const uploadExcelFile = (formData) =>
    salaryEntryService.uploadExcelFile(formData);

  return {
    getEmployees,
    getSalaryInfo,
    saveSalary,
    getEmployeeSalaryInfo,
    uploadExcelFile,
  };
});
