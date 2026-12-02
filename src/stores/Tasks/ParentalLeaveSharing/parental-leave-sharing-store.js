import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "parental-leave-sharing-store";

export const useParentalLeaveSharingStore = defineStore(storeName, () => {
  const fetchAllData = async (formData) => {
    const response = await api.post(
      "/api/tasks/parental-leave-sharing/all",
      formData
    );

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

  const getForApproval = async (empid) => {
    const response = await api.get(
      `/api/tasks/parental-leave-sharing/get-notifications/${empid}`
    );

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

  const approveRequestEdit = async (formData) => {
    const response = await api.post(
      "/api/tasks/parental-leave-sharing/approve-request",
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
    getForApproval,
    approveRequestEdit,
  };
});
