import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { requestPrintBlob } from "src/services/print/printService";

const storeName = "leave-scheduling-store";

export const useScheduledLeaveStore = defineStore(storeName, () => {
  const saveScheduledLeave = async (formData) => {
    const response = await api.post(
      `/api/employee/scheduled-leave/save`,
      formData
    );
    return response;
  };

  const reScheduleLeave = async (formData, id) => {
    const response = await api.patch(
      `/api/employee/scheduled-leave/update/${id}`,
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

  const computeScheduledLeave = async (formData) => {
    const response = await api.post(
      `/api/employee/scheduled-leave/compute`,
      formData
    );
    return response;
  };

  const getAllScheduledLeaves = async (EmpID, year) => {
    const response = await api.get(
      `/api/employee/scheduled-leave/get-dashboard/${EmpID}/${year}`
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
    const response = await api.get(
      `/api/employee/scheduled-leave/show-details/${id}`
    );
    return response;
  };

  const getEmployeeDetails = async (EmpID, year) => {
    const response = await api.get(
      `/api/employee/scheduled-leave/get-employee-details/${EmpID}/${year}`
    );

    return response;
  };

  const printScheduledLeave = async (EmpID, year) => {
    return requestPrintBlob({
      url: `/api/employee/scheduled-leave/print/${EmpID}/${year}`,
    });
  };

  const deleteScheduledLeave = async (id) => {
    const response = await api.delete(
      `/api/employee/scheduled-leave/delete-schedule/${id}`
    );
    return response;
  };

  const fetchScheduledLeave = async (empid, year) => {
    const response = await api.get(
      `/api/employee/scheduled-leave/get-employee-schedules/${empid}/${year}`
    );
    return response;
  };

  const getForApproval = async (empid) => {
    const response = await api.get(
      `/api/employee/scheduled-leave/for-approval/${empid}`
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

  const approveSched = async (formData) => {
    const response = await api.patch(
      `/api/employee/scheduled-leave/approve`,
      formData
    );
    return response;
  };

  return {
    reScheduleLeave,
    fetchScheduledLeave,
    saveScheduledLeave,
    getAllScheduledLeaves,
    getScheduledLeave,
    postScheduledLeave,
    computeScheduledLeave,
    printScheduledLeave,
    deleteScheduledLeave,
    getEmployeeDetails,
    getForApproval,
    approveSched,
  };
});
