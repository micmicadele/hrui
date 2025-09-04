import { defineStore } from "pinia";
import { event } from "quasar";
import { api } from "src/boot/axios";

const storeName = "training-and-eval-store";
export const useTrainingAndEvalStore = defineStore(storeName, () => {
  const saveTraining = async (formData) => {
    const response = await api.post(
      `/api/tasks/training-and-evaluation/save`,
      formData
    );
    return response;
  };

  const getBranches = async (event_id) => {
    const response = await api.get(
      `/api/tasks/training-and-evaluation/get-branches-included/${event_id}`
    );
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((dt, index) => ({
        no: index + 1,
        ...dt,
      }));

      return result;
    }
    return [];
  };

  const getAllTrainings = async (year) => {
    const response = await api.get(
      `/api/tasks/training-and-evaluation/${year}`
    );
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((dt, index) => ({
        no: index + 1,
        ...dt,
      }));

      return result;
    }
    return [];
  };

  const getDetails = async (event_id) => {
    const response = await api.get(
      `/api/tasks/training-and-evaluation/get-event-info/${event_id}`
    );
    return response;
  };

  const getEvaluators = async (event_id, brcode) => {
    const response = await api.get(
      `/api/tasks/training-and-evaluation/evaluators/${event_id}/${brcode}`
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

  const getAssessmentDetails = async (event_id, empid) => {
    const response = await api.get(
      `/api/tasks/training-and-evaluation/show/${event_id}/${empid}`
    );
    return response;
  };

  const updateAssessment = async (formData, id) => {
    const response = await api.patch(
      `api/tasks/training-and-evaluation/update/${id}`,
      formData
    );
    return response;
  };
  const printAssessment = async (id) => {
    const response = await api.get(
      `/api/tasks/training-and-evaluation/print/individual/${id}`
    );
    return response;
  };

  const printOverallAssessment = async (id) => {
    const response = await api.get(
      `/api/tasks/training-and-evaluation/print/overall/${id}`
    );
    return response;
  };

  const postTraining = async (id) => {
    const response = await api.patch(
      `/api/tasks/training-and-evaluation/post/${id}`
    );
    return response;
  };
  const forcePostingOfTraining = async (id) => {
    const response = await api.patch(
      `/api/tasks/training-and-evaluation/force-post/${id}`
    );
    return response;
  };
  const removeAttendeeFromTraining = async (id) => {
    const response = await api.patch(
      `/api/tasks/training-and-evaluation/remove-attendee/${id}`
    );
    return response;
  };

  const deleteTraining = async (id) => {
    const response = await api.patch(
      `/api/tasks/training-and-evaluation/delete-training/${id}`
    );
    return response;
  };

  const addAttendeesToTraining = async (formData) => {
    const response = await api.post(
      `/api/tasks/training-and-evaluation/add-attendees`,
      formData
    );
    return response;
  };

  return {
    getAllTrainings,
    saveTraining,
    getEvaluators,
    getAssessmentDetails,
    getDetails,
    updateAssessment,
    printAssessment,
    printOverallAssessment,
    postTraining,
    getBranches,
    forcePostingOfTraining,
    removeAttendeeFromTraining,
    deleteTraining,
    addAttendeesToTraining,
  };
});
