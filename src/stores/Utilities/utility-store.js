import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import {
  fetchBranches,
  fetchReferenceData,
} from "src/services/utility/referenceDataService";
import { addRowNumbers } from "src/utils/listTransformers";

const storeName = "utility-store";

export const useUtilityStore = defineStore(storeName, () => {
  const getDistinctReportTypes = async () => {
    const response = await api.get(
      `/api/utility/libraries/distinct-report-types`
    );
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((types, index) => ({
        no: index + 1,
        ...types,
      }));

      return result;
    }
    return [];
  };
  const getAllBranches = async (type) => {
    const branches = await fetchBranches({ scope: type });
    return addRowNumbers(branches);
  };
  const getAllQuestionnaire = async () => {
    const response = await api.get(`/api/utility/libraries/questionnaire-list`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((data, index) => ({
        no: index + 1,
        ...data,
      }));

      return result;
    }
    return [];
  };

  const getCutoffs = async () => {
    const response = await api.get(`/api/utility/attendance/cutoffs`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((cutoffs, index) => ({
        no: index + 1,
        ...cutoffs,
      }));

      return result;
    }
    return [];
  };

  const getActiveEmployees = async () => {
    const response = await api.get(`/api/utility/libraries/employees/Active`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((ee, index) => ({
        no: index + 1,
        ...ee,
        exclude_bond: false,
      }));

      return result;
    }
    return [];
  };

  const getAllEmployees = async () => {
    const response = await api.get(`/api/utility/libraries/employees/all`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((ee) => ({
        ...ee,
      }));

      return result;
    }

    return [];
  };

  const getEmployeeBranch = async (formData) => {
    const response = await api.post(
      `/api/utility/libraries/branch/employees`,
      formData
    );
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((ee, index) => ({
        no: index + 1,
        ...ee,
      }));

      return result;
    }
    return [];
  };

  const getDepartments = async () => {
    const departments = await fetchReferenceData("departments");
    return addRowNumbers(departments);
  };

  const getTrainors = async () => {
    const trainors = await fetchReferenceData("trainors");
    return addRowNumbers(trainors);
  };

  const getPositions = async () => {
    const positions = await fetchReferenceData("positions");
    return addRowNumbers(positions);
  };

  const getJobDescription = async (id) => {
    const response = await api.get(`/api/utility/libraries/jd/${id}`);
    return response;
  };

  const getPayingCompany = async () => {
    return fetchReferenceData("paying-company");
  };

  const getExecutives = async () => {
    const executives = await fetchReferenceData("executives");
    return addRowNumbers(executives);
  };

  const getManagersAndUp = async () => {
    const managers = await fetchReferenceData("managers");
    return addRowNumbers(managers);
  };

  const getSupervisors = async (empid) => {
    const formData = {
      LevelID: [3],
      EmpID: [empid],
    };

    const response = await api.post(`/api/utility/libraries/staff`, formData);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((visor, index) => ({
        no: index + 1,
        ...visor,
      }));

      return result;
    }
    return [];
  };

  const getSupervisoryEmployees = async (empid) => {
    const response = await api.get(`/api/utility/libraries/supervisors`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((visor, index) => ({
        no: index + 1,
        ...visor,
      }));

      return result;
    }
    return [];
  };

  const getStaff = async (managers) => {
    const formData = {
      LevelID: [3, 4],
      EmpID: managers,
    };

    const response = await api.post(`/api/utility/libraries/staff`, formData);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((staff, index) => ({
        no: index + 1,
        ...staff,
      }));

      return result;
    }
    return [];
  };

  const saveImageUrl = async (formData) => {
    const response = await api.post(
      `api/utility/libraries/image-src/save`,
      formData
    );

    return response;
  };

  const extractExcelFile = async (formData, type) => {
    let url = `/api`;

    switch (type) {
      case "salary":
        url += `/employee/salary-information/upload-excel-file`;
        break;
      case "mrf":
        url += `/tasks/mrf/extract-excel`;
        break;
      case "applicants":
        url += `/tasks/mrf/extract-application-excel`;
        break;
      // TODO: uncomment when needed
      // case "employee-information":
      //   url += `/employee/information-sheet/extract-excel-file`;
      //   break;
      // case "position-information":
      //   url += `/libraries/position/extract-excel-file`;
      //   break;
      default:
        throw new Error("Invalid type: no matching case found");
    }

    const response = await api.post(url, formData);

    return response;
  };

  const getContractuals = async () => {
    const response = await api.get(`/api/libraries/contractuals`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((staff, index) => ({
        ...staff,
      }));

      return result;
    }
    return [];
  };
  return {
    extractExcelFile,
    getContractuals,
    getAllEmployees,
    getAllBranches,
    getActiveEmployees,
    getCutoffs,
    getJobDescription,
    getPositions,
    getPayingCompany,
    getDepartments,
    getManagersAndUp,
    getExecutives,
    getSupervisors,
    getEmployeeBranch,
    getStaff,
    getSupervisoryEmployees,
    getTrainors,
    saveImageUrl,
    getDistinctReportTypes,
    getAllQuestionnaire,
  };
});
