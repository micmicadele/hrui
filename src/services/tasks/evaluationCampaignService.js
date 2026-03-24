import { api } from "src/boot/axios";
import { requestAssessmentPrint } from "src/services/tasks/assessmentPrintService";

const mapRowsWithSequence = (rows = []) =>
  rows.map((row, index) => ({
    no: index + 1,
    ...row,
  }));

const fetchSequencedRows = async (url) => {
  const response = await api.get(url);
  const { data } = response;

  if (data?.length > 0) {
    return mapRowsWithSequence(data);
  }

  return [];
};

export const createEvaluationCampaignService = ({
  taskPath,
  deletePath,
}) => {
  const basePath = `/api/tasks/${taskPath}`;

  return {
    save: (formData) => api.post(`${basePath}/save`, formData),
    fetchBranches: (eventId) =>
      fetchSequencedRows(`${basePath}/get-branches-included/${eventId}`),
    fetchList: (year) => fetchSequencedRows(`${basePath}/${year}`),
    fetchDetails: (eventId) => api.get(`${basePath}/get-event-info/${eventId}`),
    fetchEvaluators: (eventId, brcode) =>
      fetchSequencedRows(`${basePath}/evaluators/${eventId}/${brcode}`),
    fetchAssessmentDetails: (eventId, empid) =>
      api.get(`${basePath}/show/${eventId}/${empid}`),
    updateAssessment: (formData, id) =>
      api.patch(`${basePath}/update/${id}`, formData),
    printAssessment: (id) => requestAssessmentPrint(taskPath, id),
    printOverallAssessment: (id) => api.get(`${basePath}/print/overall/${id}`),
    post: (id) => api.patch(`${basePath}/post/${id}`),
    forcePost: (id) => api.patch(`${basePath}/force-post/${id}`),
    removeAttendee: (id) => api.patch(`${basePath}/remove-attendee/${id}`),
    deleteItem: (id) => api.patch(`${basePath}/${deletePath}/${id}`),
    addAttendees: (formData) => api.post(`${basePath}/add-attendees`, formData),
  };
};
