import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "questionnaire-profiling-store";

export const useQuestionnaireStore = defineStore(storeName, () => {
  const saveQuestionnaires = async (formData) => {
    const response = await api.post(
      `/api/libraries/questionnaire-profiling`,
      formData
    );
    return response;
  };

  const getAllQuestionnaires = async () => {
    const response = await api.get(`/api/libraries/questionnaire-profiling`);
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

  const updateQuestionnaire = async (formData, id) => {
    const response = await api.patch(
      `api/libraries/questionnaire-profiling/${id}`,
      formData
    );
    return response;
  };

  const getQuestionnaire = async (id) => {
    const response = await api.get(
      `/api/libraries/questionnaire-profiling/${id}`
    );
    return response;
  };

  const changeQuestionnaireStatus = async (id) => {
    const response = await api.patch(
      `/api/libraries/questionnaire-profiling/change-status/${id}`
    );
    return response;
  };

  return {
    saveQuestionnaires,
    getAllQuestionnaires,
    updateQuestionnaire,
    getQuestionnaire,
    changeQuestionnaireStatus,
  };
});
