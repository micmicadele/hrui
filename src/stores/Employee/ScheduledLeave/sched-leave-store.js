import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "leave-scheduling-store";

export const useScheduledLeaveStore = defineStore(storeName, () => {
  const saveScheduledLeave = async (formData) => {
    const response = await api.post(
      `/api/employee/scheduled-leave/save`,
      formData
    );
    return response;
  };

  const postScheduledLeave = async (formData) => {
    const response = await api.post(
      `/api/employee/scheduled-leave/post`,
      formData
    );
    return response;
  };

  const getAllScheduledLeaves = async (EmpID, year) => {
    const response = await api.get(
      `/api/employee/scheduled-leave/${EmpID}/${year}`
    );
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((sched, index) => ({
        no: index + 1,
        ...sched,
      }));

      return result;
    }
    return [];
  };

  const getScheduledLeave = async (id) => {
    const response = await api.get(`/api/employee/scheduled-leave/show/${id}`);
    return response;
  };

  const printScheduledLeave = async (EmpID, year) => {
    const response = await api.get(
      `/api/employee/scheduled-leave/print/${EmpID}/${year}`
    );
    return response;
  };

  const deleteScheduledLeave = async (id) => {
    const response = await api.delete(
      `/api/employee/scheduled-leave/show/${id}`
    );
    return response;
  };

  return {
    saveScheduledLeave,
    getAllScheduledLeaves,
    getScheduledLeave,
    postScheduledLeave,
    printScheduledLeave,
    deleteScheduledLeave,
  };
});
