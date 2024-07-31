import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "lvobotwfh";

export const useLVOBOTWFHStore = defineStore(storeName, () => {
  const getEmployees = async (empid) => {
    const response = await api.get(
      `/api/reports/lvobotwfh-monitoring/get-employee-list/${empid}`
    );

    const { data } = response;

    if (data.length > 0) {
      const result = data.map((dt, index) => ({
        no: index + 1,
        ...dt,
      }));

      return result;
    }
    return [];
  };

  const getLVOBOTWFH = async (formData) => {
    const response = await api.post(
      `/api/reports/lvobotwfh-monitoring/get-filed-lvobotwfh`,
      formData
    );

    const { data } = response;

    return data;
  };

  return {
    getEmployees,
    getLVOBOTWFH,
  };
});
