import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "infosheet-store";

export const useInfoSheetStore = defineStore(storeName, () => {
  const updateEmployeeInformation = async (formData, empid) => {
    const response = await api.patch(
      `/api/employee/information-sheet/update/${empid}`,
      formData
    );
    return response;
  };

  const getEmployeeInformation = async (id) => {
    const response = await api.get(
      `/api/employee/information-sheet/show/${id}`
    );
    return response;
  };

  const getAllEmployees = async (is_hr, EmpID) => {
    const API_URL_NON_HR = `/api/employee/information-sheet/fetch-non-hr-data/${EmpID}`;
    const API_URL_HR = `/api/employee/information-sheet`;

    const response = await api.get(is_hr == 1 ? API_URL_HR : API_URL_NON_HR);

    const { data } = response;

    if (data.length > 0) {
      const result = data.map((EE, index) => ({
        no: index + 1,
        ...EE,
      }));
      return result;
    }
    return [];
  };

  return {
    updateEmployeeInformation,
    getAllEmployees,
    getEmployeeInformation,
  };
});
