import { apiClient } from "src/services/api/client";
import { requestPrintBlob } from "src/services/print/printService";
import { addRowNumbers, toArray } from "src/utils/listTransformers";

const fetchMappedRows = async (url, mapRow = (row) => row) => {
  const { data } = await apiClient.get(url);

  return addRowNumbers(toArray(data)).map(mapRow);
};

const createInterviewService = ({
  listPath,
  mapListRow = (row) => row,
  detailsPath,
  updatePath,
  setInterviewPath,
  tagAsDonePath,
}) => ({
  fetchList: (...args) => fetchMappedRows(listPath(...args), mapListRow),

  fetchDetails: (headId, employeeId) =>
    apiClient.get(detailsPath(headId, employeeId)),

  updateAssessment: (formData, id) => apiClient.patch(updatePath(id), formData),

  setInterview: (formData, id) =>
    apiClient.patch(setInterviewPath(id), formData),

  tagAsDone: (headId, employeeId) =>
    apiClient.get(tagAsDonePath(headId, employeeId)),
});

export const entryInterviewService = {
  ...createInterviewService({
    listPath: () => `/api/employee/entry-interview`,
    detailsPath: (headId, employeeId) =>
      `/api/employee/entry-interview/show/${headId}/${employeeId}`,

    updatePath: (id) => `api/employee/entry-interview/update/${id}`,
    setInterviewPath: (id) => `api/employee/entry-interview/setInterview/${id}`,
    tagAsDonePath: (headId, employeeId) =>
      `api/employee/entry-interview/tagInterviewAsFinished/${headId}/${employeeId}`,
  }),

  save: (formData) =>
    apiClient.post(`/api/employee/entry-interview/save`, formData),

  print: (id) => apiClient.get(`/api/employee/entry-interview/print/${id}`),
};

export const exitInterviewService = {
  ...createInterviewService({
    listPath: (year) => `/api/employee/exit-interview/${year}`,
    mapListRow: (row) => ({
      ...row,
      status: row.posted == 1 && row.done == 1 && row.final == 1 ? 1 : 0,
    }),
    detailsPath: (headId, employeeId) =>
      `/api/employee/exit-interview/show/${headId}/${employeeId}`,

    updatePath: (id) => `api/employee/exit-interview/update/${id}`,
    setInterviewPath: (id) => `api/employee/exit-interview/setInterview/${id}`,
    tagAsDonePath: (headId, employeeId) =>
      `api/employee/exit-interview/tagInterviewAsFinished/${headId}/${employeeId}`,
  }),

  print: (headId, employeeId, type) => {
    const url = type == "blank" ? "print-blank" : "print";

    return requestPrintBlob({
      method: "post",
      url: `/api/employee/exit-interview/${url}`,
      data: {
        headid: headId,
        empid: employeeId,
      },
    });
  },

  markNotificationAsRead: (formData) =>
    apiClient.post(
      `/api/employee/exit-interview/mark-interviews-as-read`,
      formData
    ),

  getNotifications: (EmpID) =>
    apiClient.get(`/api/employee/exit-interview/posted-interviews/${EmpID}`),

  generateSummaryReport: (startDate, endDate) =>
    requestPrintBlob({
      method: "post",
      url: `api/employee/exit-interview/print-summary-report`,
      data: { start_date: startDate, end_date: endDate },
    }),
};
