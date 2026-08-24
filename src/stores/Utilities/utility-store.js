import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { fetchAllContractuals } from "src/services/library/contractualService";
import {
  fetchAttendanceCutoffs,
  fetchBranchEmployees,
  fetchBranches,
  fetchJobDescription,
  fetchReferenceData,
  fetchStaffByLevels,
  fetchUtilityLibraryData,
} from "src/services/utility/referenceDataService";
import { addRowNumbers, mapItems } from "src/utils/listTransformers";

const storeName = "utility-store";

export const useUtilityStore = defineStore(storeName, () => {
  const getDistinctReportTypes = async () =>
    addRowNumbers(await fetchUtilityLibraryData("distinct-report-types"));
  const getAllBranches = async (type) => {
    const branches = await fetchBranches({ scope: type });
    return addRowNumbers(branches);
  };
  const getAllQuestionnaire = async () =>
    addRowNumbers(await fetchUtilityLibraryData("questionnaire-list"));

  const getCutoffs = async () => addRowNumbers(await fetchAttendanceCutoffs());

  const getActiveEmployees = async () =>
    mapItems(
      addRowNumbers(await fetchUtilityLibraryData("employees-active")),
      (employee) => ({
        ...employee,
        exclude_bond: false,
      })
    );

  const getActiveEmployeesByDepartment = async (department) =>
    mapItems(
      addRowNumbers(
        await fetchUtilityLibraryData("employees-active", {
          Department: department,
        })
      ),
      (employee) => ({
        ...employee,
        exclude_bond: false,
      })
    );

  const getAllEmployees = async () => fetchUtilityLibraryData("employees-all");

  const getEmployeeBranch = async (formData) =>
    addRowNumbers(await fetchBranchEmployees(formData));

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

  const getJobDescription = (id) => fetchJobDescription(id);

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

  const getSupervisors = async (empid) =>
    addRowNumbers(
      await fetchStaffByLevels({
        levelIds: [3],
        employeeIds: [empid],
      })
    );

  const getSupervisoryEmployees = async () =>
    addRowNumbers(await fetchUtilityLibraryData("supervisors"));

  const getStaff = async (managers) =>
    addRowNumbers(
      await fetchStaffByLevels({
        levelIds: [3, 4, 4.1],
        employeeIds: managers,
      })
    );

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
      case "employee awards and recognition":
        url += `/employee/awards-and-recognition/upload-excel-file`;
        break;
      case "employee records":
        url += `/employee/records/upload-excel-file`;
        break;
      case "job classification":
        url += `/employee/information-sheet/job-classification/upload-excel-file`;
        break;
      case "leave credits":
        url += `/reports/leave-ledger/upload-audited-and-finalized-leave-report`;
        break;
      default:
        throw new Error("Invalid type: no matching case found");
    }

    const response = await api.post(url, formData);

    return response;
  };

  const getContractuals = async () => fetchAllContractuals();
  return {
    extractExcelFile,
    getContractuals,
    getAllEmployees,
    getAllBranches,
    getActiveEmployees,
    getActiveEmployeesByDepartment,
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
