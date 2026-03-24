import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { createAssessmentCampaignService } from "src/services/tasks/assessmentCampaignService";
import {
  requestBlankAssessmentPrint,
} from "src/services/tasks/assessmentPrintService";

const storeName = "9-box-tool-store";
export const use9BoxToolstore = defineStore(storeName, () => {
  const assessmentService = createAssessmentCampaignService({
    taskPath: "9-box-tool",
  });

  const postAssessment = async (id, continueAction) => {
    const response = await api.patch(
      `/api/tasks/9-box-tool/post/${id}/${continueAction}`
    );
    return response;
  };

  const printBlankForm = async (id) => {
    return requestBlankAssessmentPrint("9-box-tool", id);
  };

  return {
    getAll9BoxTool: assessmentService.fetchList,
    save9BoxTool: assessmentService.save,
    getEvaluators: assessmentService.fetchEvaluators,
    getAssessmentDetails: assessmentService.fetchAssessmentDetails,
    updateAssessment: assessmentService.updateAssessment,
    printAssessment: assessmentService.printAssessment,
    printOverallAssessment: assessmentService.printOverallAssessment,
    postAssessment,
    printBlankForm,
  };
});
