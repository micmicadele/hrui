import { defineStore } from "pinia";
import { api, parser_api } from "src/boot/axios";
import { requestPrintBlob } from "src/services/print/printService";

const storeName = "applicant-store";

export const useApplicantStore = defineStore(storeName, () => {
  const saveApplicant = async (formData) => {
    const response = await api.post(
      `/api/tasks/applicant-monitoring/save`,
      formData
    );
    return response;
  };

  const updateApplicant = async (formData, id) => {
    const response = await api.patch(
      `/api/tasks/applicant-monitoring/update/${id}`,
      formData
    );
    return response;
  };

  const getApplicantDetails = async (id) => {
    const response = await api.get(
      `/api/tasks/applicant-monitoring/applicant/${id}`
    );
    return response;
  };

  const deleteApplicant = async (id) => {
    const response = await api.delete(
      `/api/tasks/applicant-monitoring/deleteApplicant/${id}`
    );
    return response;
  };

  const printApplicant = async (id) => {
    return requestPrintBlob({
      url: `/api/tasks/applicant-monitoring/print/${id}`,
    });
  };

  const getAllApplicants = async (mrfid) => {
    const response = await api.get(`/api/tasks/applicant-monitoring/${mrfid}`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((Applicant, index) => ({
        no: index + 1,
        full_name:
          Applicant.firstName +
          " " +
          (Applicant?.middleName ? Applicant.middleName : "") +
          " " +
          Applicant.lastName,

        ...Applicant,
      }));

      return result;
    }
    return [];
  };

  const parseResume = async (formData) => {
    const response = await parser_api.post(`/parse-resume`, formData);

    return response;
  };

  const getPendingInterviews = async (empid) => {
    const types = ["hr", "deptHead"];

    const promises = types.map(async (type) => {
      const formData = {
        empid: empid,
        type: type,
      };

      const response = await api.post(
        `/api/tasks/applicant-monitoring/pending-interviews`,
        formData
      );

      const responseData = response.data;

      return responseData.map((Applicant, index) => ({
        ...Applicant,
        type: type,
        no: index + 1,
      }));
    });

    const results = await Promise.all(promises);

    const data = results.flat(); // Merge all arrays into one
    return data;
  };

  const tagInterviewResult = async (formData) => {
    const response = await api.post(
      `/api/tasks/applicant-monitoring/tag-interview-result`,
      formData
    );
    return response;
  };

  return {
    parseResume,
    saveApplicant,
    getAllApplicants,
    updateApplicant,
    getApplicantDetails,
    printApplicant,
    deleteApplicant,
    getPendingInterviews,
    tagInterviewResult,
  };
});
