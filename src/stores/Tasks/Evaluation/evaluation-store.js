import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "cfd-store";
export const useCFDStore = defineStore(storeName, () => {
  const getAllEvaluations = async (year) => {
    const response = await api.get(
      `/api/tasks/employee-evaluation/get-all/${year}`
    );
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

  return {
    getAllEvaluations,
  };
});
