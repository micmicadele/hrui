import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "leave-ledger-store";

export const useLeaveLedgerStore = defineStore(storeName, () => {
  const getAllLeave = async (formData) => {
    const response = await api.post(
      `/api/reports/leave-ledger/fetch-all`,
      formData
    );

    const { data } = response;

    if (data.length > 0) {
      const result = data.map((data, index) => ({
        no: index + 1,
        ...data,
      }));

      return result;
    }
    return [];
  };

  const getFiledLeave = async (formData) => {
    const response = await api.post(
      `/api/reports/leave-ledger/fetch-filed-leave`,
      formData
    );

    const { data } = response;

    if (data.length > 0) {
      const result = data.map((data, index) => ({
        no: index + 1,
        ...data,
      }));

      return result;
    }
    return [];
  };

  const getEmployeeLeave = async (EmpID, year) => {
    const response = await api.get(
      `/api/reports/leave-ledger/${EmpID}/${year}`
    );
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((data, index) => ({
        no: index + 1,
        ...data,
      }));

      return result;
    }
    return [];
  };

  const extractLeave = async (formData, type) => {
    if (type == 1) {
      const response = await api.post(
        `/api/reports/leave-ledger/generate-new-ee-credits`,
        formData
      );
      return response;
    } else if (type == 2) {
      const response = await api.post(
        `/api/reports/leave-ledger/generate-all-ee-credits`,
        formData
      );
      return response;
    }
  };

  const generateLeaveDetails = async (formData, type) => {
    const response = await api.post(
      `/api/reports/leave-ledger/generate-finalized-leave-report/${type}`,
      formData
    );
    return response;
  };

  const uploadExcelFile = async (formData) => {
    const response = await api.post(
      `/api/reports/leave-ledger/upload-audited-and-finalized-leave-report`,
      formData
    );
    return response;
  };

  const editLeave = async (formData, EmpID) => {
    const response = await api.post(
      `/api/reports/leave-ledger/edit-leave-credits/${EmpID}`,
      formData
    );
    return response;
  };

  const getForApproval = async (EmpID) => {
    const response = await api.get(
      `/api/reports/leave-ledger/for-approval/${EmpID}`
    );
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((data) => ({
        ...data,
      }));

      return result;
    }
    return [];
  };

  const approveLeaveEdit = async (formData) => {
    const response = await api.post(
      `/api/reports/leave-ledger/approve`,
      formData
    );
    return response;
  };

  const saveEditRequest = async (formData) => {
    const response = await api.post(
      `/api/reports/leave-ledger/edit-leave-credits`,
      formData
    );
    return response;
  };

  return {
    getFiledLeave,
    saveEditRequest,
    getAllLeave,
    editLeave,
    uploadExcelFile,
    extractLeave,
    getEmployeeLeave,
    getForApproval,
    generateLeaveDetails,
    approveLeaveEdit,
  };
});
