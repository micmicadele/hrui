import { defineStore } from "pinia";
import { createEvaluationCampaignService } from "src/services/tasks/evaluationCampaignService";

const storeName = "training-and-eval-store";
export const useTrainingAndEvalStore = defineStore(storeName, () => {
  const evaluationService = createEvaluationCampaignService({
    taskPath: "training-and-evaluation",
    deletePath: "delete-training",
  });

  return {
    getAllTrainings: evaluationService.fetchList,
    saveTraining: evaluationService.save,
    getEvaluators: evaluationService.fetchEvaluators,
    getAssessmentDetails: evaluationService.fetchAssessmentDetails,
    getDetails: evaluationService.fetchDetails,
    updateAssessment: evaluationService.updateAssessment,
    printAssessment: evaluationService.printAssessment,
    printOverallAssessment: evaluationService.printOverallAssessment,
    postTraining: evaluationService.post,
    getBranches: evaluationService.fetchBranches,
    forcePostingOfTraining: evaluationService.forcePost,
    removeAttendeeFromTraining: evaluationService.removeAttendee,
    deleteTraining: evaluationService.deleteItem,
    addAttendeesToTraining: evaluationService.addAttendees,
  };
});
