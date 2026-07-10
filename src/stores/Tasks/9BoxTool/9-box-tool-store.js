import { defineStore } from "pinia";
import { createAssessmentCampaignService } from "src/services/tasks/assessmentCampaignService";

const storeName = "9-box-tool-store";
export const use9BoxToolstore = defineStore(storeName, () => {
  const assessmentService = createAssessmentCampaignService({
    taskPath: "9-box-tool",
    supportsBlankPrint: true,
    postRequest: ({ api, basePath, id, args }) => {
      const [continueAction = "no"] = args;

      return api.patch(`${basePath}/post/${id}/${continueAction}`);
    },
  });

  return {
    getAll9BoxTool: assessmentService.fetchList,
    save9BoxTool: assessmentService.save,
    getEvaluators: assessmentService.fetchEvaluators,
    getAssessmentDetails: assessmentService.fetchAssessmentDetails,
    updateAssessment: assessmentService.updateAssessment,
    printAssessment: assessmentService.printAssessment,
    printOverallAssessment: assessmentService.printOverallAssessment,
    postAssessment: assessmentService.post,
    printBlankForm: assessmentService.printBlankForm,
  };
});
