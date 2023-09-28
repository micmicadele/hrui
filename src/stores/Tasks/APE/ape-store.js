import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { classTypes } from "src/pages/Tasks/APE/constants/options";

const storeName = "ape-store";

export const useAPEStore = defineStore(storeName, () => {
  const saveAPE = async (formData) => {
    const response = await api.post(`/api/annual-physical-exam/save`, formData);
    return response;
  };

  const generateExcel = async (formData) => {
    const response = await api.post(
      `/api/annual-physical-exam/generateExcel`,
      formData
    );

    const { data } = response;

    if (data.length > 0) {
      const result = data.map((APE, index) => ({
        no: index + 1,
        name: APE.wname,
        position: APE.positn,
        DateOfAPE: APE.dateApe ? APE.dateAPe : "TBA",
        clinicalAssessmentAndRecommendations: APE.clinical ? APE.clinical : "",
        MedicalAssessmentRatingAndRecommendation: APE.medical
          ? classTypes[APE.medical]
          : "",
        FollowUpCheckUP: APE.dateFollowUp ? APE.dateFollowUp : "TBA",
        MedicalExaminationAndRecommendation: "",
      }));

      return result;
    }
    return [];
  };

  const updateAPE = async (formData, id) => {
    const response = await api.patch(
      `api/annual-physical-exam/update/${id}`,
      formData
    );
    return response;
  };

  const tagAPEasDone = async (id) => {
    const response = await api.patch(`api/annual-physical-exam/tag/${id}`);
    return response;
  };

  const getAPEDetails = async (id) => {
    const response = await api.get(`/api/annual-physical-exam/show/${id}`);
    return response;
  };

  const getAllAPE = async () => {
    const response = await api.get(`/api/annual-physical-exam`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((APE, index) => ({
        no: index + 1,
        ...APE,
      }));

      return result;
    }
    return [];
  };

  return {
    saveAPE,
    getAllAPE,
    updateAPE,
    getAPEDetails,
    tagAPEasDone,
    generateExcel,
  };
});
