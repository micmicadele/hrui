import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { requestPrintBlob } from "src/services/print/printService";

const storeName = "lvobotwfh";

export const useLVOBOTWFHStore = defineStore(storeName, () => {
  const getEmployees = async (empid) => {
    const response = await api.get(
      `/api/reports/lvobotwfh-monitoring/get-employee-list/${empid}`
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

  const getLVOBOTWFH = async (formData) => {
    const response = await api.post(
      `/api/reports/lvobotwfh-monitoring/get-filed-lvobotwfh`,
      formData
    );

    const { data } = response;

    return data;
  };

  const printAll = async (formData) => {
    return requestPrintBlob({
      url: `/api/reports/lvobotwfh-monitoring/print-filed-lvobotwfh/${JSON.stringify(
        formData
      )}`,
    });
  };

  const deleteLVOBOTWFH = async (formData) => {
    const response = await api.post(
      `/api/reports/lvobotwfh-monitoring/remove-filed-lvobotwfh`,
      formData
    );

    return response;
  };

  const setArrivalDate = async (formData) => {
    const response = await api.post(
      `/api/reports/lvobotwfh-monitoring/set-arrival-date`,
      formData
    );

    return response;
  };

  const fetchFiledApplication = async (formData) => {
    const response = await api.post(
      `/api/reports/lvobotwfh-monitoring/fetch-filed-lvobotwfh`,
      formData
    );

    return response;
  };

  // Manual Filing
  const saveManualFiling = async (formData) => {
    const response = await api.post(
      `/api/reports/lvobotwfh-monitoring/save-manual-filing`,
      formData
    );

    return response;
  };

  const reviewManualFiling = async (formData) => {
    const response = await api.post(
      `/api/reports/lvobotwfh-monitoring/review-filing`,
      formData
    );
    return response;
  };

  const checkIfForDA = async (formData) => {
    const response = await api.post(
      `/api/reports/lvobotwfh-monitoring/check-for-violation`,
      formData
    );
    return response;
  };

  const printOBTForm = async (RecordNo, UserID) => {
    return requestPrintBlob({
      url: `/api/reports/lvobotwfh-monitoring/print-filed-obt/${RecordNo}/${UserID}`,
    });
  };

  const forwardFiling = async (formData) => {
    const response = await api.post(
      `/api/reports/lvobotwfh-monitoring/forward-filing`,
      formData
    );
    return response;
  };

  return {
    getEmployees,
    getLVOBOTWFH,
    printAll,
    deleteLVOBOTWFH,
    setArrivalDate,
    fetchFiledApplication,
    saveManualFiling,
    reviewManualFiling,
    checkIfForDA,
    printOBTForm,
    forwardFiling,
  };
});
