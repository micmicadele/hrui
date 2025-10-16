import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "summary-of-attendance-profiling-store";

export const useAttendanceStore = defineStore(storeName, () => {
  const extractDTR = async (formData) => {
    const response = await api.post(`/api/utility/dtr/finalize`, formData);
    return response;
  };

  const getCutoffs = async (year) => {
    const response = await api.get(`/api/utility/dtr/cutoff/${year}`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((cutoffs, index) => ({
        no: index + 1,
        ...cutoffs,
      }));

      return result;
    }
    return [];
  };

  const printAttendanceSummary = async (formData) => {
    const response = await api.get(
      `/api/utility/print/generate-attendance/${formData.pay_month}/${formData.pay_year}/${formData.division}/${formData.pay_freq}`
    );
    return response;
  };

  const printTMANEReport = async (formData) => {
    const response = await api.post(
      `/api/utility/dtr/print-tmane-report/${formData.pay_month}/${formData.pay_year}/${formData.UserID}`,
      {},
      {
        responseType: "blob",
        headers: {
          Accept: "application/pdf",
        },
      }
    );

    const { data } = response;

    const blob = new Blob([data], { type: "application/pdf" });
    const url = window.URL.createObjectURL(blob);

    return url;
  };

  const getRequests = async (formData) => {
    const response = await api.get(
      `/api/utility/dtr/get-refinalization-requests/${formData.pay_month}/${formData.pay_year}`
    );
    return response;
  };

  const requestForRefinalization = async (formData) => {
    const response = await api.post(`/api/utility/dtr/re-finalize`, formData);
    return response;
  };

  const approveRefinalization = async (formData) => {
    const response = await api.patch(`/api/utility/dtr/approve`, formData);
    return response;
  };

  const getForApproval = async (empid) => {
    const response = await api.get(`/api/utility/dtr/for-approval/${empid}`);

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

  return {
    extractDTR,
    getCutoffs,
    printAttendanceSummary,
    getRequests,
    printTMANEReport,
    getRequests,
    requestForRefinalization,
    approveRefinalization,
    getForApproval,
  };
});
