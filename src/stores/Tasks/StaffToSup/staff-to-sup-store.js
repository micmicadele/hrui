import { defineStore } from "pinia";
import { createAssessmentCampaignService } from "src/services/tasks/assessmentCampaignService";

const storeName = "staff-to-supervisor-store";
export const useStaffToSupStore = defineStore(storeName, () => {
  const assessmentService = createAssessmentCampaignService({
    taskPath: "staff-to-supervisor",
    supportsSinglePost: true,
  });

  return {
    getAllStaffToSup: assessmentService.fetchList,
    saveStaffToSup: assessmentService.save,
    getEvaluators: assessmentService.fetchEvaluators,
    getAssessmentDetails: assessmentService.fetchAssessmentDetails,
    updateAssessment: assessmentService.updateAssessment,
    printAssessment: assessmentService.printAssessment,
    printOverallAssessment: assessmentService.printOverallAssessment,
    postSingleAssessment: assessmentService.postSingle,
    postAssessment: assessmentService.post,
  };
});
