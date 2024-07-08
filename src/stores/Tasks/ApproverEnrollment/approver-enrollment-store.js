import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "approver-enrollment-store";
export const useApproverStore = defineStore(storeName, () => {
  const getApprovers = async (EmpID, UserID) => {
    const response = await api.get(
      `/api/tasks/approver-enrollment/get/${EmpID}/${UserID}`
    );

    return response;
  };

  const saveApprovers = async (formData, EmpID) => {
    const response = await api.post(
      `/api/tasks/approver-enrollment/save/${EmpID}`,
      formData
    );
    return response;
  };

  return {
    getApprovers,
    saveApprovers,
  };
});
