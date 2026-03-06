import { defineStore } from "pinia";
import { api } from "src/boot/axios";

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
    const employee_id = sessionStorage.getItem("hr_emp_id");

    const response = await api.get(
      `/api/utility/libraries/branches/${employee_id}/${type}`
    );
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((br, index) => ({
        no: index + 1,
        ...br,
      }));

      return result;
    }
    return [];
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
    const response = await api.get(`/api/utility/libraries/departments`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((dep, index) => ({
        no: index + 1,
        ...dep,
      }));

      return result;
    }
    return [];
  };

  const getTrainors = async () => {
    const response = await api.get(`/api/utility/libraries/trainors`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((tr, index) => ({
        no: index + 1,
        ...tr,
      }));

      return result;
    }
    return [];
  };

  const getPositions = async () => {
    const response = await api.get(`/api/utility/libraries/positions`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((pos, index) => ({
        no: index + 1,
        ...pos,
      }));

      return result;
    }
    return [];
  };

  const getJobDescription = async (id) => {
    const response = await api.get(`/api/utility/libraries/jd/${id}`);
    return response;
  };

  const getPayingCompany = async () => {
    const response = await api.get(`/api/utility/libraries/paying-company`);
    const { data } = response;

    if (data) {
      return data;
    }

    return [];
  };

  const getExecutives = async () => {
    const response = await api.get(`/api/utility/libraries/executives`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((exec, index) => ({
        no: index + 1,
        ...exec,
      }));

      return result;
    }
    return [];
  };

  const getManagersAndUp = async () => {
    const response = await api.get(`/api/utility/libraries/managers`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((mng, index) => ({
        no: index + 1,
        ...mng,
      }));

      return result;
    }
    return [];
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
