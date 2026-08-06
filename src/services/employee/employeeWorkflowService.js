import { apiClient } from "src/services/api/client";
import { requestPrintBlob } from "src/services/print/printService";
import { addRowNumbers, toArray } from "src/utils/listTransformers";

const fetchMappedRows = async (url, mapper = (row) => row) => {
  const { data } = await apiClient.get(url);
  return addRowNumbers(toArray(data)).map(mapper);
};

export const scheduledLeaveService = {
  save: (formData) =>
    apiClient.post(`/api/employee/scheduled-leave/save`, formData),
  update: (formData, id) =>
    apiClient.patch(`/api/employee/scheduled-leave/update/${id}`, formData),
  post: (formData) =>
    apiClient.post(`/api/employee/scheduled-leave/post`, formData),
  compute: (formData) =>
    apiClient.post(`/api/employee/scheduled-leave/compute`, formData),
  fetchDashboard: (employeeId, year) =>
    fetchMappedRows(
      `/api/employee/scheduled-leave/get-dashboard/${employeeId}/${year}`
    ),
  fetchDetails: (id) =>
    apiClient.get(`/api/employee/scheduled-leave/show-details/${id}`),
  fetchEmployeeDetails: (employeeId, year) =>
    apiClient.get(
      `/api/employee/scheduled-leave/get-employee-details/${employeeId}/${year}`
    ),
  print: (employeeId, year) =>
    requestPrintBlob({
      url: `/api/employee/scheduled-leave/print/${employeeId}/${year}`,
    }),
  deleteItem: (id) =>
    apiClient.delete(`/api/employee/scheduled-leave/delete-schedule/${id}`),
  fetchEmployeeSchedules: (employeeId, year) =>
    apiClient.get(
      `/api/employee/scheduled-leave/get-employee-schedules/${employeeId}/${year}`
    ),
  fetchForApproval: (employeeId) =>
    fetchMappedRows(`/api/employee/scheduled-leave/for-approval/${employeeId}`),
  approve: (formData) =>
    apiClient.patch(`/api/employee/scheduled-leave/approve`, formData),
};

export const suspensionEntryService = {
  fetchEmployeesWithViolations: () =>
    fetchMappedRows(`/api/employee/suspension-entry/employees-with-violations`),
  fetchDashboard: (employeeId, isHr) => {
    const url =
      isHr == 1 || isHr == "1"
        ? `/api/employee/suspension-entry/`
        : `/api/employee/suspension-entry/non-hr/${employeeId}`;

    return fetchMappedRows(url);
  },
  fetchEmployeeSuspensions: async (employeeId) => {
    const { data } = await apiClient.get(
      `/api/employee/suspension-entry/fetch-suspensions/${employeeId}`
    );

    return toArray(data);
  },
  fetchRemovalRequests: (employeeId) =>
    fetchMappedRows(
      `/api/employee/suspension-entry/removal-requests/${employeeId}`
    ),
  getNotifications: (employeeId) =>
    fetchMappedRows(
      `/api/employee/suspension-entry/unrendered-suspensions/${employeeId}`
    ),

  save: (formData) =>
    apiClient.post(`/api/employee/suspension-entry/save-suspensions`, formData),
  fetchDetails: (headuid) =>
    apiClient.get(`/api/employee/suspension-entry/details/${headuid}`),
  deleteSuspensionDate: (formData) =>
    apiClient.post(
      `/api/employee/suspension-entry/remove-suspension-date`,
      formData
    ),
  tag: (id) =>
    apiClient.post(`/api/employee/suspension-entry/tag-suspension/${id}`),
  fetchUnrendered: async (formData) => {
    const { data } = await apiClient.post(
      `/api/employee/suspension-entry/extract-unrendered-suspensions`,
      formData
    );

    return toArray(data);
  },
  fetchRendered: (id) =>
    fetchMappedRows(
      `/api/employee/suspension-entry/extract-rendered-suspensions/${id}`
    ),
  fetchForApproval: (employeeId) =>
    fetchMappedRows(
      `/api/employee/suspension-entry/for-approval/${employeeId}`
    ),
  fetchForApprovalHrStaff: (employeeId) =>
    fetchMappedRows(
      `/api/employee/suspension-entry/for-approval-staff/${employeeId}`
    ),

  markNotificationAsRead: (formData) =>
    apiClient.post(
      `/api/utility/libraries/mark-notifications-as-read`,
      formData
    ),
  approve: (formData) =>
    apiClient.patch(`/api/employee/suspension-entry/approve`, formData),
  approveRemovalRequest: (formData) =>
    apiClient.post(`/api/employee/suspension-entry/approve-requests`, formData),
  markAsRead: (formData) =>
    apiClient.patch(`/api/employee/suspension-entry/mark-as-read`, formData),
};
