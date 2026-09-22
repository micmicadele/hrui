import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { requestPrintBlob } from "src/services/print/printService";

const storeName = "summary-of-attendance-profiling-store";

export const useAttendanceStore = defineStore(storeName, () => {
  const extractDTR = async (formData) => {
    const response = await api.post(`/api/utility/dtr/finalize`, formData);
    return response;
  };

  const getOvertimeCutoffs = async () => {
    const response = await api.get(`/api/utility/dtr/overtime-cutoff`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((cutoffs) => ({
        label: `${cutoffs?.month} - ${cutoffs?.year}`,
        value: { pmonth: cutoffs?.month, pyear: cutoffs?.year },
      }));

      return result;
    }
    return [];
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

  const generateOvertimeSummary = async (formData) => {
    const response = await api.post(
      `/api/utility/dtr/get-overtime-summary`,
      formData
    );
    return response;
  };

  const printAttendanceSummary = async (formData) => {
    return requestPrintBlob({
      url: `/api/utility/print/generate-attendance/${formData.pay_month}/${formData.pay_year}/${formData.division}/${formData.pay_freq}`,
    });
  };

  const printTMANEReport = async (formData) => {
    return requestPrintBlob({
      method: "post",
      url: `/api/utility/dtr/print-tmane-report/${formData.pay_month}/${formData.pay_year}/${formData.UserID}`,
      data: {},
    });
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

  const extractSummaryOfAttendance = async (formData) => {
    return requestPrintBlob({
      method: "post",
      url: `/api/utility/print/generate-attendance-summary`,
      data: formData,
    });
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
    getOvertimeCutoffs,
    generateOvertimeSummary,
    extractSummaryOfAttendance,
  };
});
