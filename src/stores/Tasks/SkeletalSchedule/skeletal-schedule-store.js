import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { requestPrintBlob } from "src/services/print/printService";

const storeName = "skeletal-schedule-store";
export const useSkeletalScheduleStore = defineStore(storeName, () => {
  const getBranchAccess = async (UserID) => {
    const response = await api.get(
      `/api/tasks/skeletal-schedule/branch-access/${UserID}`
    );
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((branches, index) => ({
        ...branches,
      }));

      return result;
    }
    return [];
  };

  const getSkeletalSched = async (year, UserID) => {
    const response = await api.get(
      `/api/tasks/skeletal-schedule/get-details/${year}/${UserID}`
    );
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((skeletal, index) => ({
        no: index + 1,
        ...skeletal,
      }));

      return result;
    }
    return [];
  };

  const getFormDetails = async (UserID, BrCode) => {
    const response = await api.get(
      `/api/tasks/skeletal-schedule/get-form-details/${UserID}/${BrCode}`
    );
    return response;
  };

  const saveDetails = async (formData) => {
    const response = await api.post(
      `/api/tasks/skeletal-schedule/save-skeletal-details`,
      formData
    );
    return response;
  };

  const printSchedule = async (headuid) => {
    return requestPrintBlob({
      url: `/api/tasks/skeletal-schedule/print-schedule/${headuid}`,
    });
  };
  return {
    getSkeletalSched,
    getFormDetails,
    saveDetails,
    printSchedule,
    getBranchAccess,
  };
});
