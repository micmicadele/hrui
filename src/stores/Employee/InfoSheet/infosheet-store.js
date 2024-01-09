import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "infosheet-store";

export const useInfoSheetStore = defineStore(storeName, () => {
  const updateEmployeeInformation = async (formData, empid) => {
    const response = await api.post(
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

  const getAllEmployees = async () => {
    const response = await api.get(`/api/employee/information-sheet`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((EE, index) => ({
        no: index + 1,
        ...EE,
      }));
      console.log(result);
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
