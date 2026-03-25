import { defineStore } from "pinia";
import { createAssessmentCampaignService } from "src/services/tasks/assessmentCampaignService";

const storeName = "skip-level-store";
export const useSkipLevelStore = defineStore(storeName, () => {
  const assessmentService = createAssessmentCampaignService({
    taskPath: "skip-level",
    supportsExcelExtract: true,
  });

  return {
    getAllSkipLevel: assessmentService.fetchList,
    saveSkipLevel: assessmentService.save,
    getEvaluators: assessmentService.fetchEvaluators,
    getAssessmentDetails: assessmentService.fetchAssessmentDetails,
    updateAssessment: assessmentService.updateAssessment,
    printAssessment: assessmentService.printAssessment,
    printOverallAssessment: assessmentService.printOverallAssessment,
    postAssessment: assessmentService.post,
    extractExcel: assessmentService.extractExcel,
  };
});
