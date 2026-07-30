import { defineStore } from "pinia";
import { exitInterviewService } from "src/services/employee/interviewService";

const storeName = "exit-interview-store";

export const useExitInterviewStore = defineStore(storeName, () => {
  const getAllExitInterview = (year) => exitInterviewService.fetchList(year);

  const updateAssessment = (formData, id) =>
    exitInterviewService.updateAssessment(formData, id);

  const getAssessmentDetails = (headid, empid) =>
    exitInterviewService.fetchDetails(headid, empid);

  const setInterview = (formData, id) =>
    exitInterviewService.setInterview(formData, id);

  const tagAsDone = (headid, id) => exitInterviewService.tagAsDone(headid, id);

  const printExitInterviewDetails = (headid, empid, type) =>
    exitInterviewService.print(headid, empid, type);

  const generateSummaryReport = (start_date, end_date) =>
    exitInterviewService.generateSummaryReport(start_date, end_date);

  const markNotificationAsRead = (formData) =>
    exitInterviewService.markNotificationAsRead(formData);

  const getNotifications = (EmpID) =>
    exitInterviewService.getNotifications(EmpID);

  return {
    getAllExitInterview,
    getAssessmentDetails,
    generateSummaryReport,
    updateAssessment,
    setInterview,
    markNotificationAsRead,
    getNotifications,
    tagAsDone,
    printExitInterviewDetails,
  };
});
