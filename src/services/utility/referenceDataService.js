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
};

const getHrEmployeeId = () => sessionStorage.getItem("hr_emp_id");

export const fetchReferenceData = async (type) => {
  const endpoint = REFERENCE_ENDPOINTS[type];

  if (!endpoint) {
    throw new Error(`Unsupported reference data type: ${type}`);
  }

  const { data } = await apiClient.get(endpoint);
  return toArray(data);
};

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
