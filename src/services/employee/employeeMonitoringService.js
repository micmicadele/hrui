import { api } from "src/boot/axios";
import { requestPrintBlob } from "../print/printService";

export const employeeMonitoringService = {
  fetchNonReportingDashboard: async () => {
    const response = await api.get(`/api/employee/non-reporting/dashboard`);

    return response.data ?? [];
  },

  fetchForApproval: async (empid) => {
    const response = await api.get(
      `/api/employee/non-reporting/for-approval/${empid}`
    );

    return response.data ?? [];
  },

  extractNonReporting: async () => {
    const response = await api.post(`/api/employee/non-reporting/extract`);

    return response.data ?? [];
  },

  submitNonReporting: async (formData) => {
    const response = await api.post(
      `/api/employee/non-reporting/save-details`,
      formData
    );

    return response;
  },

  fetchData: async (formData) => {
    const response = await api.post(
      `/api/employee/non-reporting/fetch-details`,
      formData
    );

    return response;
  },

  cancelMemorandum: async (uid) => {
    const response = await api.post(
      `/api/employee/non-reporting/cancel-notice`,
      { uid: uid }
    );

    return response;
  },

  approveFilings: async (formData) => {
    const response = await api.post(
      `/api/employee/non-reporting/approve`,
      formData
    );
    return response;
  },

  printMemorandum: async (uid) => {
    return requestPrintBlob({
      method: "post",
      url: "/api/employee/non-reporting/print-memorandum",
      data: { uid: uid },
    });
  },
};
