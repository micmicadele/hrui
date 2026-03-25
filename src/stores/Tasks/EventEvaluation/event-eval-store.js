import { defineStore } from "pinia";
import { createEvaluationCampaignService } from "src/services/tasks/evaluationCampaignService";

const storeName = "event-and-eval-store";
export const useEventAndEvalStore = defineStore(storeName, () => {
  const evaluationService = createEvaluationCampaignService({
    taskPath: "event-and-evaluation",
    deletePath: "delete-event",
  });

  return {
    getAllEvent: evaluationService.fetchList,
    saveEvent: evaluationService.save,
    getEvaluators: evaluationService.fetchEvaluators,
    getAssessmentDetails: evaluationService.fetchAssessmentDetails,
    getDetails: evaluationService.fetchDetails,
    updateAssessment: evaluationService.updateAssessment,
    printAssessment: evaluationService.printAssessment,
    printOverallAssessment: evaluationService.printOverallAssessment,
    postEvent: evaluationService.post,
    getBranches: evaluationService.fetchBranches,
    forcePostingOfEvent: evaluationService.forcePost,
    removeAttendeeFromEvent: evaluationService.removeAttendee,
    deleteEvent: evaluationService.deleteItem,
    addAttendeesToEvent: evaluationService.addAttendees,
  };
});
