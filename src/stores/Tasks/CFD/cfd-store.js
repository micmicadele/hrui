import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "cfd-store";
export const useCFDStore = defineStore(storeName, () => {
  const getAllCFD = async () => {
    const response = await api.get(`/api/cfd`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((CFD, index) => ({
        no: index + 1,
        Pending_Approver: CFD.Approver == "" ? "" : CFD.Approver,
        ...CFD,
      }));

      return result;
    }
    return [];
  };

  const getCFDByRequestor = async (id) => {
    const response = await api.get(`/api/cfd/requestor/${id}`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((CFD, index) => ({
        no: index + 1,
        Pending_Approver: CFD.Approver == "" ? "" : CFD.Approver,
        ...CFD,
      }));

      return result;
    }
    return [];
  };

  const approveCFD = async (formData) => {
    const response = await api.patch(`api/cfd/approve`, formData);
    return response;
  };

  const saveCFD = async (formData) => {
    const response = await api.post(`api/cfd/save`, formData);
    return response;
  };

  const checkIfMember = async (empid) => {
    const response = await api.get(`/api/cfd/checkIfMember/${empid}`);
    return response;
  };

  const getCFMembers = async () => {
    const response = await api.get(`/api/cfd/members`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((CFD, index) => ({
        no: index + 1,
        ...CFD,
      }));

      return result;
    }
    return [];
  };

  const getForApproval = async (empid) => {
    const response = await api.get(`/api/cfd/for-approval/${empid}`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((CFD, index) => ({
        no: index + 1,
        ...CFD,
      }));

      return result;
    }
    return [];
  };
  return {
    getAllCFD,
    getCFDByRequestor,
    approveCFD,
    saveCFD,
    getCFMembers,
    checkIfMember,
    getForApproval,
  };
});
