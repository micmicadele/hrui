import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "records";

export const useRecordsStore = defineStore(storeName, () => {
  const getRecords = async (EmpID) => {
    const response = await api.get(`api/employee/records/${EmpID}`);

    const { data } = response;

    if (data.length > 0) {
      const result = data.map((data, index) => ({
        no: index + 1,
        ...data,
      }));

      return result;
    }

    return [];
  };

  const saveRecords = async (formData) => {
    const response = await api.post(`api/employee/records/save`, formData);

    return response;
  };

  const deleteRecords = async (uid, UserID) => {
    const response = await api.delete(
      `api/employee/records/delete/${uid}/${UserID}`
    );

    return response;
  };

  const getEmployeeDetails = async (EmpID) => {
    const response = await api.get(`api/employee/records/show/${EmpID}`);

    return response;
  };

  return {
    getRecords,
    saveRecords,
    deleteRecords,
    getEmployeeDetails,
  };
});
