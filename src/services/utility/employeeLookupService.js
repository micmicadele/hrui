import { apiClient } from "src/services/api/client";
import { toArray } from "src/utils/listTransformers";

export const fetchEmployeeInformation = async (empId) =>
  apiClient.get(
    `/api/utility/employee-information/get-employee-information/${empId}`
  );

export const fetchAllEmployees = async (eRem) => {
  const { data } = await apiClient.get(
    `/api/utility/employee-information/get-all-employees/${eRem}`
  );

  return toArray(data);
};

export const fetchBranchEmployees = async ({
  eRem,
  division,
  frequency,
  empId,
}) => {
  const { data } = await apiClient.get(
    `/api/utility/employee-information/get-branch-employees/${division}/${frequency}/${eRem}/${empId}`
  );

  return toArray(data);
};
