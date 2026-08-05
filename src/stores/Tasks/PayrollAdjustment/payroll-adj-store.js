import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { fetchUtilityLibraryData } from "src/services/utility/referenceDataService";

const storeName = "payroll-adj-store";

const checkIfMinDay = (min, day) => {
  if (min > 0) {
    return " min(s)";
  }

  if (day > 0) {
    return " day(s)";
  }

  return "";
};

export const usePayrollAdjustmentStore = defineStore(storeName, () => {
  const getEmployeeDetails = async (EmpID, UserID) => {
    const response = await api.get(
      `/api/tasks/payroll-adjustment/get-employee-details/${EmpID}/${UserID}`
    );
    return response;
  };

  const getAdjustments = async (EmpID) => {
    const response = await api.get(`/api/tasks/payroll-adjustment/${EmpID}`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((dt, index) => ({
        ...dt,
        minday: `${
          parseFloat(dt.min) + parseFloat(dt.day) > 0
            ? parseFloat(dt.min) + parseFloat(dt.day)
            : "-"
        } ${checkIfMinDay(dt.min, dt.day)}`,
      }));

      return result;
    }
    return [];
  };

  const getAdjustmentTypes = async () =>
    fetchUtilityLibraryData("adjustment-types");

  const getOvertimeTypes = async () =>
    fetchUtilityLibraryData("overtime-types");

  const saveAdjustment = async (formData) => {
    const response = await api.post(
      `/api/tasks/payroll-adjustment/save-request`,
      formData
    );
    return response;
  };

  const updateAdjustment = async (formData, adjid) => {
    const response = await api.patch(
      `/api/tasks/payroll-adjustment/update-request/${adjid}`,
      formData
    );
    return response;
  };

  const getAdjustmentRequest = async (adjid) => {
    const response = await api.get(
      `/api/tasks/payroll-adjustment/get-adjustment-request/${adjid}`
    );
    return response;
  };

  const deleteAdjustment = async (adjid, UserID) => {
    const response = await api.delete(
      `/api/tasks/payroll-adjustment/delete-request/${adjid}/${UserID}`
    );
    return response;
  };

  return {
    getAdjustmentTypes,
    getOvertimeTypes,
    getEmployeeDetails,
    getAdjustments,
    saveAdjustment,
    deleteAdjustment,
    getAdjustmentRequest,
    updateAdjustment,
  };
});
