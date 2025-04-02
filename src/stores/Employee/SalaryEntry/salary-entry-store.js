import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "salary-entry";

export const useSalaryEntryStore = defineStore(storeName, () => {
  const getEmployees = async () => {
    const response = await api.get(`api/employee/salary-information`);

    const { data } = response;

    if (data.length > 0) {
      const result = data.map((data, index) => ({
        ...data,
      }));

      return result;
    }

    return [];
  };

  const getSalaryInfo = async (EmpID) => {
    const response = await api.get(
      `api/employee/salary-information/view/${EmpID}`
    );

    const { data } = response;

    return data;
  };

  const getEmployeeSalaryInfo = async (EmpID) => {
    const response = await api.get(
      `api/employee/salary-information/edit/${EmpID}`
    );

    const { data } = response;

    return data;
  };

  const saveSalary = async (formData, EmpID) => {
    const response = await api.patch(
      `api/employee/salary-information/update/${EmpID}`,
      formData
    );

    const { data } = response;

    return data;
  };

  const uploadExcelFile = async (formData) => {
    const response = await api.post(
      `/api/employee/salary-information/upload-excel-file`,
      formData
    );
    return response;
  };

  return {
    getEmployees,
    getSalaryInfo,
    saveSalary,
    getEmployeeSalaryInfo,
    uploadExcelFile,
  };
});
