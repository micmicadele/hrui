import { defineStore } from "pinia";
import { ref } from "vue";
import { api } from "src/boot/axios";

const storeName = "employee";

export const useEmployeeStatusStore = defineStore(storeName, () => {
  const getEmployees = async () => {
    const response = await api.get(`api/employee/status`);

    const { data } = response;

    if (data.length > 0) {
      const result = data.map((data, index) => ({
        no: ++index,
        ...data,
      }));

      return result;
    }

    return [];
  };

  const getEmployeeStatus = async (EmpID) => {
    const response = await api.get(`api/employee/status/show/ ${EmpID}`);

    const { data } = response;

    return data;
  };

  return { getEmployees, getEmployeeStatus };
});
