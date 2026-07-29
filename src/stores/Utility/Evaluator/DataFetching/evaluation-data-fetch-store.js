import { defineStore } from "pinia";
import {
  approveCrdEditRequest,
  fetchAttendanceBranchEmployeeOptions,
  fetchAttendanceBranchOptions,
  fetchAttendanceEmployeeInformation,
  fetchAttendanceEmployeeOptions,
  fetchAttendanceTimeIdOptions,
  fetchCrdEditApprovals,
  fetchPendingLeaveApplications,
  fetchPendingOfficialBusiness,
  fetchTotalEmergencyLeave,
  fetchUneditedOfficialBusiness,
} from "src/services/utility/attendanceDataService";

const storeName = "attendance-evaluator-data-store";

export const useAttendanceEvaluatorDataStore = defineStore(storeName, () => {
  const getAllBranches = async (scope = "all") =>
    fetchAttendanceBranchOptions({ scope });

  const getAllTimeIds = async () => fetchAttendanceTimeIdOptions();

  // Employee Info
  const getEmployeeInformation = async (EmpID) =>
    fetchAttendanceEmployeeInformation(EmpID);

  const getAllEmployees = async (eRem) => fetchAttendanceEmployeeOptions(eRem);

  const getBranchEmployees = async (eRem, Div, Freq, EmpID) => {
    return fetchAttendanceBranchEmployeeOptions({
      eRem,
      division: Div,
      frequency: Freq,
      empId: EmpID,
    });
  };

  //Pending Applications
  const getPendingOBT = async (EmpID, month, year) => {
    return fetchPendingOfficialBusiness(EmpID, month, year);
  };

  const getUneditedOBT = async (EmpID, month, year) => {
    return fetchUneditedOfficialBusiness(EmpID, month, year);
  };

  const getPendingLV = async (EmpID, month, year, type) => {
    return fetchPendingLeaveApplications(EmpID, month, year, type);
  };

  const getTotalEL = async (EmpID, month, year, Division) => {
    return fetchTotalEmergencyLeave(EmpID, month, year, Division);
  };

  const getCRDEditForApproval = async (EmpID) => fetchCrdEditApprovals(EmpID);

  const approveCRDEdit = async (formData) => approveCrdEditRequest(formData);

  return {
    getAllEmployees,
    getTotalEL,
    getBranchEmployees,
    getEmployeeInformation,
    getPendingOBT,
    getUneditedOBT,
    getPendingLV,
    getAllBranches,
    getAllTimeIds,
    getCRDEditForApproval,
    approveCRDEdit,
  };
});
