import { defineStore } from "pinia";
import { entryInterviewService } from "src/services/employee/interviewService";

const storeName = "entry-interview-store";

export const useEntryInterviewStore = defineStore(storeName, () => {
  const saveEntryInterview = (formData) => entryInterviewService.save(formData);

  const printEntryInterviewDetails = (id) => entryInterviewService.print(id);

  const getAllEntryInterview = () => entryInterviewService.fetchList();

  const getAssessmentDetails = (headid, empid) =>
    entryInterviewService.fetchDetails(headid, empid);

  const updateAssessment = (formData, id) =>
    entryInterviewService.updateAssessment(formData, id);

  const setInterview = (formData, id) =>
    entryInterviewService.setInterview(formData, id);

  const tagAsDone = (headid, id) => entryInterviewService.tagAsDone(headid, id);

  return {
    saveEntryInterview,
    getAllEntryInterview,
    printEntryInterviewDetails,
    updateAssessment,
    setInterview,
    getAssessmentDetails,
    tagAsDone,
  };
});
