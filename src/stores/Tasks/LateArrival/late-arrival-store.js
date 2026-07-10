import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "late-arrival-store";

export const useLateArrivalStore = defineStore(storeName, () => {
  const getDashboard = async () => {
    const response = await api.get(`/api/tasks/late-arrival/dashboard`);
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

  return {
    getDashboard,
  };
});
