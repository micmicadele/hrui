import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import {
  requestAssessmentPrint,
  requestOverallAssessmentPrint,
} from "src/services/tasks/assessmentPrintService";

const storeName = "skip-level-store";
export const useSkipLevelStore = defineStore(storeName, () => {
  const saveSkipLevel = async (formData) => {
    const response = await api.post(`/api/tasks/skip-level/save`, formData);
    return response;
  };

  const getAllSkipLevel = async (year) => {
    const response = await api.get(`/api/tasks/skip-level/${year}`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((skip, index) => ({
        no: index + 1,
        evaluatee_name: skip.evaluee_name.trim(),
        position: skip.positn.trim(),
        evaluation_period: skip.period + " of " + skip.year,
        ...skip,
      }));

      return result;
    }
    return [];
  };

  const getEvaluators = async (headid) => {
    const response = await api.get(
      `/api/tasks/skip-level/evaluators/${headid}`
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
      `/api/tasks/skip-level/show/${headid}/${empid}`
    );
    return response;
  };

  const updateAssessment = async (formData, id) => {
    const response = await api.patch(
      `api/tasks/skip-level/update/${id}`,
      formData
    );
    return response;
  };
  const printAssessment = async (id) => {
    return requestAssessmentPrint("skip-level", id);
  };

  const printOverallAssessment = async (id) => {
    return requestOverallAssessmentPrint("skip-level", id);
  };

  const postAssessment = async (id) => {
    const response = await api.patch(`/api/tasks/skip-level/post/${id}`);
    return response;
  };

  const extractExcel = async (year) => {
    const response = await api.get(
      `/api/tasks/skip-level/extract-excel/overall/${year}`
    );

    const { data } = response;

    if (data?.length > 0) {
      let result = data.map((item, index) => ({ ...item }));

      return result;
    }

    return [];
  };

  return {
    getAllSkipLevel,
    saveSkipLevel,
    getEvaluators,
    getAssessmentDetails,
    updateAssessment,
    printAssessment,
    printOverallAssessment,
    postAssessment,
    extractExcel,
  };
});
