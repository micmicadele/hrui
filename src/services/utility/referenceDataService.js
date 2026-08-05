import { apiClient } from "src/services/api/client";
import { toArray } from "src/utils/listTransformers";

const REFERENCE_ENDPOINTS = {
  departments: "/api/utility/libraries/departments",
  executives: "/api/utility/libraries/executives",
  managers: "/api/utility/libraries/managers",
  "loan-types": "/api/utility/libraries/loan-types",
  positions: "/api/utility/libraries/positions",
  "paying-company": "/api/utility/libraries/paying-company",
  trainors: "/api/utility/libraries/trainors",
  "distinct-report-types": "/api/utility/libraries/distinct-report-types",
  "questionnaire-list": "/api/utility/libraries/questionnaire-list",
  "employees-active": "/api/utility/libraries/employees/Active",
  "employees-all": "/api/utility/libraries/employees/all",
  supervisors: "/api/utility/libraries/supervisors",
  "adjustment-types": "/api/utility/libraries/adjustment-types",
  "overtime-types": "/api/utility/libraries/overtime-types",
  "da-violations": "/api/utility/libraries/da-violations",
  "da-penalties": "/api/utility/libraries/da-penalties",
  "extract-columns": "/api/utility/libraries/extract-columns",
};

const getHrEmployeeId = () => sessionStorage.getItem("hr_emp_id");

export const fetchReferenceData = async (type, params = {}) => {
  const endpoint = REFERENCE_ENDPOINTS[type];

  if (!endpoint) {
    throw new Error(`Unsupported reference data type: ${type}`);
  }

  const { data } = await apiClient.get(endpoint, { params });
  return toArray(data);
};

export const fetchUtilityLibraryData = (type, params) =>
  fetchReferenceData(type, params);

export const fetchBranches = async ({
  employeeId = getHrEmployeeId(),
  scope = "all",
} = {}) => {
  const { data } = await apiClient.get(
    `/api/utility/libraries/branches/${employeeId}/${scope}`
  );

  return toArray(data);
};

export const fetchTimeSchedules = async () => {
  const { data } = await apiClient.get(`/api/utility/libraries/time-schedules`);
  return toArray(data);
};

export const fetchLoanSubTypes = async (type) => {
  const { data } = await apiClient.get(
    `/api/utility/libraries/loan-sub-types/${type}`
  );

  return toArray(data);
};

export const fetchLibraryItems = async (type, options = {}) => {
  switch (type) {
    case "branches":
      return fetchBranches(options);
    case "time-schedules":
      return fetchTimeSchedules();
    default:
      return fetchUtilityLibraryData(type);
  }
};

export const fetchAttendanceCutoffs = async () => {
  const { data } = await apiClient.get(`/api/utility/attendance/cutoffs`);
  return toArray(data);
};

export const fetchBranchEmployees = async (formData) => {
  const { data } = await apiClient.post(
    `/api/utility/libraries/branch/employees`,
    formData
  );

  return toArray(data);
};

export const fetchStaffByLevels = async ({ levelIds, employeeIds }) => {
  const { data } = await apiClient.post(`/api/utility/libraries/staff`, {
    LevelID: levelIds,
    EmpID: employeeIds,
  });

  return toArray(data);
};

export const fetchJobDescription = (id) =>
  apiClient.get(`/api/utility/libraries/jd/${id}`);
