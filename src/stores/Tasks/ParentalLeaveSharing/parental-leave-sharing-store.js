import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "parental-leave-sharing-store";

export const useParentalLeaveSharingStore = defineStore(storeName, () => {
  const fetchAllData = async () => {
    const response = await api.get("/api/tasks/parental-leave-sharing/all");

    const { data } = response;

    if (data?.length > 0) {
      return data.map((item, index) => {
        return {
          index: index + 1,
          ...item,
        };
      });
    }

    return [];
  };

  const cancelData = async (formData) => {
    const response = await api.post(
      "/api/tasks/parental-leave-sharing/cancel",
      formData
    );

    return response;
  };

  const saveData = async (formData) => {
    const response = await api.post(
      "/api/tasks/parental-leave-sharing/save",
      formData
    );

    return response;
  };

  const showData = async (formData) => {
    const response = await api.post(
      "/api/tasks/parental-leave-sharing/show",
      formData
    );

    return response;
  };
  return {
    fetchAllData,
    cancelData,
    saveData,
    showData,
  };
});
