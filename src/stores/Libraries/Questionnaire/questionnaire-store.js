import { defineStore } from "pinia";
import { createLibraryCrudService } from "src/services/library/libraryCrudService";

const storeName = "questionnaire-profiling-store";
const questionnaireService = createLibraryCrudService({
  resourcePath: "questionnaire-profiling",
});

export const useQuestionnaireStore = defineStore(storeName, () => {
  const saveQuestionnaires = (formData) => questionnaireService.save(formData);

  const getAllQuestionnaires = () => questionnaireService.fetchList();

  const updateQuestionnaire = (formData, id) =>
    questionnaireService.update(formData, id);

  const getQuestionnaire = (id) => questionnaireService.fetchOne(id);

  const changeQuestionnaireStatus = (id) =>
    questionnaireService.patchToPath(
      `/api/libraries/questionnaire-profiling/change-status/${id}`
    );

  return {
    saveQuestionnaires,
    getAllQuestionnaires,
    updateQuestionnaire,
    getQuestionnaire,
    changeQuestionnaireStatus,
  };
});
