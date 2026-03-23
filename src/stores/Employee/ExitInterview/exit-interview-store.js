import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { requestPrintBlob } from "src/services/print/printService";

const storeName = "exit-interview-store";

export const useExitInterviewStore = defineStore(storeName, () => {
  const getAllExitInterview = async (year) => {
    const response = await api.get(`/api/employee/exit-interview/${year}`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((EI, index) => ({
        no: index + 1,
        status: EI.posted == 1 && EI.done == 1 && EI.final == 1 ? 1 : 0,
        ...EI,
      }));

      return result;
    }
    return [];
  };
  const updateAssessment = async (formData, id) => {
    const response = await api.patch(
      `api/employee/exit-interview/update/${id}`,
      formData
    );
    return response;
  };

  const getAssessmentDetails = async (headid, empid) => {
    const response = await api.get(
      `/api/employee/exit-interview/show/${headid}/${empid}`
    );
    return response;
  };

  const setInterview = async (formData, id) => {
    const response = await api.patch(
      `api/employee/exit-interview/setInterview/${id}`,
      formData
    );
    return response;
  };

  const tagAsDone = async (headid, id) => {
    const response = await api.get(
      `api/employee/exit-interview/tagInterviewAsFinished/${headid}/${id}`
    );
    return response;
  };

  const printExitInterviewDetails = async (headid, empid, type) => {
    let url = "print";

    if (type == "blank") {
      url = "print-blank";
    }

    return requestPrintBlob({
      method: "post",
      url: `/api/employee/exit-interview/${url}`,
      data: {
        headid,
        empid,
      },
    });
  };

  const generateSummaryReport = async (start_date, end_date) => {
    return requestPrintBlob({
      method: "post",
      url: `api/employee/exit-interview/print-summary-report`,
      data: { start_date, end_date },
    });
  };

  return {
    getAllExitInterview,
    getAssessmentDetails,
    generateSummaryReport,
    updateAssessment,
    setInterview,
    tagAsDone,
    printExitInterviewDetails,
  };
});
