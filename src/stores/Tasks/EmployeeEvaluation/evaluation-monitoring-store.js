import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "employee-monitoring-store";

export const useEvaluationMonitoringStore = defineStore(storeName, () => {
  const getEvaluation = async (year) => {
    const response = await api.get(`api/tasks/evaluation-monitoring/${year}`);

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

  return { getEvaluation };
});
