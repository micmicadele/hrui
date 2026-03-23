import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import {
  requestAssessmentPrint,
  requestOverallAssessmentPrint,
} from "src/services/tasks/assessmentPrintService";

const storeName = "staff-to-supervisor-store";
export const useStaffToSupStore = defineStore(storeName, () => {
  const saveStaffToSup = async (formData) => {
    const response = await api.post(
      `/api/tasks/staff-to-supervisor/save`,
      formData
    );
    return response;
  };

  const getAllStaffToSup = async (year) => {
    const response = await api.get(`/api/tasks/staff-to-supervisor/${year}`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((staff, index) => ({
        no: index + 1,
        evaluatee_name: staff.evaluee_name.trim(),
        position: staff.positn.trim(),
        evaluation_period: staff.period + " of " + staff.year,
        ...staff,
      }));

      return result;
    }
    return [];
  };

  const getEvaluators = async (headid) => {
    const response = await api.get(
      `/api/tasks/staff-to-supervisor/evaluators/${headid}`
    );
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((evaluator, index) => ({
        no: index + 1,
        ...evaluator,
      }));

      return result;
    }
    return [];
  };

  const getAssessmentDetails = async (headid, empid) => {
    const response = await api.get(
      `/api/tasks/staff-to-supervisor/show/${headid}/${empid}`
    );
    return response;
  };

  const updateAssessment = async (formData, id) => {
    const response = await api.patch(
      `api/tasks/staff-to-supervisor/update/${id}`,
      formData
    );
    return response;
  };
  const printAssessment = async (id) => {
    return requestAssessmentPrint("staff-to-supervisor", id);
  };

  const printOverallAssessment = async (id) => {
    return requestOverallAssessmentPrint("staff-to-supervisor", id);
  };

  const postAssessment = async (id) => {
    const response = await api.patch(
      `/api/tasks/staff-to-supervisor/post/${id}`
    );
    return response;
  };

  const postSingleAssessment = async (id) => {
    const response = await api.patch(
      `/api/tasks/staff-to-supervisor/post-single-assessment/${id}`
    );
    return response;
  };

  return {
    getAllStaffToSup,
    saveStaffToSup,
    getEvaluators,
    getAssessmentDetails,
    updateAssessment,
    printAssessment,
    printOverallAssessment,
    postSingleAssessment,
    postAssessment,
  };
});
