import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "9-box-tool-store";
export const use9BoxToolstore = defineStore(storeName, () => {
  const save9BoxTool = async (formData) => {
    const response = await api.post(`/api/tasks/9-box-tool/save`, formData);
    return response;
  };

  const getAll9BoxTool = async (year) => {
    const response = await api.get(`/api/tasks/9-box-tool/${year}`);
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
      `/api/tasks/9-box-tool/evaluators/${headid}`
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
      `/api/tasks/9-box-tool/show/${headid}/${empid}`
    );
    return response;
  };

  const updateAssessment = async (formData, id) => {
    const response = await api.patch(
      `api/tasks/9-box-tool/update/${id}`,
      formData
    );
    return response;
  };
  const printAssessment = async (id) => {
    const response = await api.get(
      `/api/tasks/9-box-tool/print/individual/${id}`
    );
    return response;
  };

  const printOverallAssessment = async (id) => {
    const response = await api.get(`/api/tasks/9-box-tool/print/overall/${id}`);
    return response;
  };

  const postAssessment = async (id, continueAction) => {
    const response = await api.patch(
      `/api/tasks/9-box-tool/post/${id}/${continueAction}`
    );
    return response;
  };

  const printBlankForm = async (id) => {
    const response = await api.get(
      `/api/tasks/9-box-tool/print/blank-form/${id}`
    );
    return response;
  };

  return {
    getAll9BoxTool,
    save9BoxTool,
    getEvaluators,
    getAssessmentDetails,
    updateAssessment,
    printAssessment,
    printOverallAssessment,
    postAssessment,
    printBlankForm,
  };
});
