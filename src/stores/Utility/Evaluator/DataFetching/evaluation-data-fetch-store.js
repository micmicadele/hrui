import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "evaluation-data-fetching-store";

export const useAttendanceStore = defineStore(storeName, () => {
  // Employee Info
  const getEmployeeInformation = async (EmpID) => {
    const response = await api.get(
      `/api/utility/employee-information/get-employee-information/${EmpID}`
    );
    return response;
  };

  const getAllEmployees = async (eRem) => {
    const response = await api.get(
      `/api/utility/employee-information/get-all-employees/${eRem}`
    );
    return response;
  };

  const getBranchEmployees = async (eRem, Div, Freq) => {
    const response = await api.get(
      `/api/utility/employee-information/get-branch-employees/${Div}/${Freq}/${eRem}`
    );
    return response;
  };

  //Pending Applications
  const getPendingOBT = async (EmpID, month, year) => {
    const response = await api.get(
      `/api/utility/pending-applications/get-pending-ob/${EmpID}/${month}/${year}`
    );
    return response;
  };

  const getUneditedOBT = async (EmpID, month, year) => {
    const response = await api.get(
      `/api/utility/pending-applications/get-unedited-ob/${EmpID}/${month}/${year}`
    );
    return response;
  };

  const getPendingLV = async (EmpID, month, year, type) => {
    const response = await api.get(
      `/api/utility/pending-applications/get-pending-leave/${EmpID}/${month}/${year}/${type}`
    );
    return response;
  };
  return {
    getAllEmployees,
    getBranchEmployees,
    getEmployeeInformation,
    getPendingOBT,
    getUneditedOBT,
    getPendingLV,
  };
});
