import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "entry-interview-store";

export const useEntryInterviewStore = defineStore(storeName, () => {
  const saveEntryInterview = async (formData) => {
    const response = await api.post(
      `/api/employee/entry-interview/save`,
      formData
    );
    return response;
  };

  const printEntryInterviewDetails = async (id) => {
    const response = await api.get(`/api/employee/entry-interview/print/${id}`);
    return response;
  };

  const getAllEntryInterview = async () => {
    const response = await api.get(`/api/employee/entry-interview`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((EI, index) => ({
        no: index + 1,

        ...EI,
      }));

      return result;
    }
    return [];
  };
  const getAssessmentDetails = async (headid, empid) => {
    const response = await api.get(
      `/api/employee/entry-interview/show/${headid}/${empid}`
    );
    return response;
  };
  const updateAssessment = async (formData, id) => {
    const response = await api.patch(
      `api/employee/entry-interview/update/${id}`,
      formData
    );
    return response;
  };

  const setInterview = async (formData, id) => {
    const response = await api.patch(
      `api/employee/entry-interview/setInterview/${id}`,
      formData
    );
    return response;
  };

  const tagAsDone = async (headid, id) => {
    const response = await api.get(
      `api/employee/entry-interview/tagInterviewAsFinished/${headid}/${id}`
    );
    return response;
  };
  return {
    saveEntryInterview,
    getAllEntryInterview,
    printEntryInterviewDetails,
    updateAssessment,
    setInterview,
    getAssessmentDetails,
    tagAsDone,
  };
});
