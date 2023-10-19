import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "applicant-store";

export const useApplicantStore = defineStore(storeName, () => {
  const saveApplicant = async (formData) => {
    const response = await api.post(`/api/applicant-monitoring/save`, formData);
    return response;
  };

  const updateApplicant = async (formData, id) => {
    const response = await api.patch(
      `api/applicant-monitoring/update/${id}`,
      formData
    );
    return response;
  };

  const getApplicantDetails = async (id) => {
    const response = await api.get(`/api/applicant-monitoring/applicant/${id}`);
    return response;
  };

  const deleteApplicant = async (id) => {
    const response = await api.delete(
      `/api/applicant-monitoring/deleteApplicant/${id}`
    );
    return response;
  };

  const printApplicant = async (id) => {
    const response = await api.get(`/api/applicant-monitoring/print/${id}`);
    return response;
  };

  const getAllApplicants = async (mrfid) => {
    const response = await api.get(`/api/applicant-monitoring/${mrfid}`);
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

  return {
    saveApplicant,
    getAllApplicants,
    updateApplicant,
    getApplicantDetails,
    printApplicant,
    deleteApplicant,
  };
});
