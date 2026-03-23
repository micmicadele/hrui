import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { requestPrintBlob } from "src/services/print/printService";

const storeName = "cfd-store";
export const useCFDStore = defineStore(storeName, () => {
  const getAllCFD = async () => {
    const response = await api.get(`/api/tasks/cfd`);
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
    const response = await api.get(`/api/tasks/cfd/requestor/${id}`);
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
    const response = await api.patch(`/api/tasks/cfd/approve`, formData);
    return response;
  };

  const saveCFD = async (formData) => {
    const response = await api.post(`/api/tasks/cfd/save`, formData);
    return response;
  };

  const checkIfMember = async (empid) => {
    const response = await api.get(`/api/tasks/cfd/check-if-member/${empid}`);
    return response;
  };

  const getCFMembers = async () => {
    const response = await api.get(`/api/tasks/cfd/members`);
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
    const response = await api.get(`/api/tasks/cfd/for-approval/${empid}`);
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

  const printExtractedData = async (formData) => {
    return requestPrintBlob({
      url: `/api/tasks/cfd/print-extracted-data/${formData.type}/${formData.year}/${formData.UserID}`,
    });
  };

  return {
    getAllCFD,
    getCFDByRequestor,
    approveCFD,
    saveCFD,
    getCFMembers,
    checkIfMember,
    getForApproval,
    printExtractedData,
  };
});
