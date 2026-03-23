import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { requestPrintBlob } from "src/services/print/printService";

const storeName = "staff-scheduling-store";

export const useStaffSchedStore = defineStore(storeName, () => {
  const saveStaffSched = async (formData) => {
    const response = await api.post(
      `/api/tasks/staff-scheduling/save`,
      formData
    );
    return response;
  };

  const getAllStaffSched = async (empid, is_hr) => {
    const response = await api.get(
      `/api/tasks/staff-scheduling/get-all/${empid}/${is_hr}`
    );
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((staff, index) => ({
        no: index + 1,
        ...staff,
      }));

      return result;
    }
    return [];
  };

  const updateStaffSched = async (formData, id) => {
    const response = await api.patch(
      `/api/tasks/staff-scheduling/update/${id}`,
      formData
    );
    return response;
  };

  const getStaffSched = async (id) => {
    const response = await api.get(`/api/tasks/staff-scheduling/view/${id}`);
    return response;
  };

  const generateSchedule = async (formData) => {
    const response = await api.post(
      `/api/tasks/staff-scheduling/generate-schedule`,
      formData
    );
    return response;
  };

  const fetchBranchEmployees = async (formData) => {
    const response = await api.post(
      `/api/tasks/staff-scheduling/branch/employees`,
      formData
    );
    return response;
  };

  const getForApproval = async (empid) => {
    const response = await api.get(
      `/api/tasks/staff-scheduling/for-approval/${empid}`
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
      `/api/tasks/staff-scheduling/approve`,
      formData
    );
    return response;
  };

  const printSchedule = async (id, empid) => {
    return requestPrintBlob({
      url: `/api/tasks/staff-scheduling/print-schedule/${id}/${empid}`,
    });
  };

  const fetchBranch = async (empid, is_hr) => {
    const response = await api.get(
      `/api/tasks/staff-scheduling/branches/${empid}/${is_hr}`
    );
    return response;
  };

  const deleteSched = async (headuid, empid) => {
    const response = await api.post(`/api/tasks/staff-scheduling/delete`, {
      headuid: headuid,
      empid: empid,
    });
    return response;
  };

  return {
    deleteSched,
    printSchedule,
    saveStaffSched,
    getAllStaffSched,
    getStaffSched,
    updateStaffSched,
    fetchBranchEmployees,
    generateSchedule,
    getForApproval,
    approveSched,
    fetchBranch,
  };
});
