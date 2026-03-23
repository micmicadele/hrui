import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { requestAssessmentPrint } from "src/services/tasks/assessmentPrintService";

const storeName = "event-and-eval-store";
export const useEventAndEvalStore = defineStore(storeName, () => {
  const saveEvent = async (formData) => {
    const response = await api.post(
      `/api/tasks/event-and-evaluation/save`,
      formData
    );
    return response;
  };

  const getBranches = async (event_id) => {
    const response = await api.get(
      `/api/tasks/event-and-evaluation/get-branches-included/${event_id}`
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

  const getAllEvent = async (year) => {
    const response = await api.get(`/api/tasks/event-and-evaluation/${year}`);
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
      `/api/tasks/event-and-evaluation/get-event-info/${event_id}`
    );
    return response;
  };

  const getEvaluators = async (event_id, brcode) => {
    const response = await api.get(
      `/api/tasks/event-and-evaluation/evaluators/${event_id}/${brcode}`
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
      `/api/tasks/event-and-evaluation/show/${event_id}/${empid}`
    );
    return response;
  };

  const updateAssessment = async (formData, id) => {
    const response = await api.patch(
      `api/tasks/event-and-evaluation/update/${id}`,
      formData
    );
    return response;
  };
  const printAssessment = async (id) => {
    return requestAssessmentPrint("event-and-evaluation", id);
  };

  const printOverallAssessment = async (id) => {
    const response = await api.get(
      `/api/tasks/event-and-evaluation/print/overall/${id}`
    );
    return response;
  };

  const postEvent = async (id) => {
    const response = await api.patch(
      `/api/tasks/event-and-evaluation/post/${id}`
    );
    return response;
  };

  const forcePostingOfEvent = async (id) => {
    const response = await api.patch(
      `/api/tasks/event-and-evaluation/force-post/${id}`
    );
    return response;
  };

  const removeAttendeeFromEvent = async (id) => {
    const response = await api.patch(
      `/api/tasks/event-and-evaluation/remove-attendee/${id}`
    );
    return response;
  };

  const deleteEvent = async (id) => {
    const response = await api.patch(
      `/api/tasks/event-and-evaluation/delete-event/${id}`
    );
    return response;
  };

  const addAttendeesToEvent = async (formData) => {
    const response = await api.post(
      `/api/tasks/event-and-evaluation/add-attendees`,
      formData
    );
    return response;
  };

  return {
    getAllEvent,
    saveEvent,
    getEvaluators,
    getAssessmentDetails,
    getDetails,
    updateAssessment,
    printAssessment,
    printOverallAssessment,
    postEvent,
    getBranches,
    forcePostingOfEvent,
    removeAttendeeFromEvent,
    deleteEvent,
    addAttendeesToEvent,
  };
});
