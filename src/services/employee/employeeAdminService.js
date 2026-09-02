import { makeDateReadableBasic } from "src/hooks/dateTimeFormatter";
import { apiClient } from "src/services/api/client";
import { requestPrintBlob } from "src/services/print/printService";
import { addRowNumbers, toArray } from "src/utils/listTransformers";

const fetchMappedRows = async (url, mapRow = (row) => row) => {
  const { data } = await apiClient.get(url);
  return addRowNumbers(toArray(data)).map(mapRow);
};

export const coeService = {
  save: (formData) =>
    apiClient.post(`/api/employee/coe-application/save`, formData),

  approveFilings: (formData) =>
    apiClient.post(`/api/employee/coe-application/batch-approval`, formData),

  update: (formData, id) =>
    apiClient.patch(`api/employee/coe-application/update/${id}`, formData),

  fetchDetails: (id) => apiClient.get(`/api/employee/coe-application/${id}`),

  fetchForApproval: (id) =>
    apiClient.get(`/api/employee/coe-application/for-approval/${id}`),

  fetchAll: () => fetchMappedRows(`/api/employee/coe-application`),

  fetchByRequestor: (id) =>
    fetchMappedRows(`/api/employee/coe-application/requestor/${id}`),

  print: (id, employeeId) =>
    requestPrintBlob({
      url: `/api/employee/coe-application/print/${id}/${employeeId}`,
    }),
};

export const branchAssignmentService = {
  save: (formData) =>
    apiClient.post(`/api/employee/temporary-branch-assignment/save`, formData),

  update: (formData, id) =>
    apiClient.patch(
      `api/employee/temporary-branch-assignment/update/${id}`,
      formData
    ),

  fetchDetails: (id) =>
    apiClient.get(`/api/employee/temporary-branch-assignment/show/${id}`),

  deleteItem: (id) =>
    apiClient.delete(`/api/employee/temporary-branch-assignment/delete/${id}`),

  tagDone: (id, endDate) =>
    apiClient.patch(
      `/api/employee/temporary-branch-assignment/tag-data/${id}/${endDate}`
    ),

  fetchAll: (type, params) => {
    const url =
      type === 1
        ? `/api/employee/temporary-branch-assignment/hr/${params.year}`
        : `/api/employee/temporary-branch-assignment/non-hr/${params.year}/${params.UserID}`;

    return fetchMappedRows(url);
  },
};

export const employeeStatusService = {
  fetchEmployees: (year, month) =>
    fetchMappedRows(`api/employee/status/${month}/${year}`, (row) => ({
      ...row,
      encoded_by: `${row?.encoder ? row?.encoder : ""} - ${
        row?.dateEncoded ? makeDateReadableBasic(row?.dateEncoded) : ""
      }`,
    })),

  fetchDetails: (id) =>
    apiClient.get(`api/employee/status/show/status/details/${id}`),

  save: (formData) => apiClient.post(`api/employee/status/save`, formData),

  cancel: (id) => apiClient.patch(`api/employee/status/cancel/${id}`),
};
