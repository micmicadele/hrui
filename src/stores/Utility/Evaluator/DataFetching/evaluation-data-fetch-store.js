import moment from "moment";
import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "evaluation-data-fetching-store";

export const useEvalDataFetch = defineStore(storeName, () => {
  const getAllBranches = async () => {
    const employee_id = sessionStorage.getItem("hr_emp_id");

    const response = await api.get(
      `/api/utility/libraries/branches/${employee_id}/all`
    );
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((br) => ({
        value: br.brloc.trim(),
        label: br.brloc.trim(),
      }));

      return result;
    }
    return [];
  };

  const getAllTimeIds = async () => {
    const response = await api.get(`/api/utility/libraries/time-schedules`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((tid) => ({
        value: tid.timeid,
        label: tid.timeid + " - " + tid.description,
      }));

      return result;
    }
    return [];
  };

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
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((ee) => ({
        value: ee.EmpID,
        label: ee.Wname.trim(),
      }));

      return result;
    }
    return [];
  };

  const getBranchEmployees = async (eRem, Div, Freq, EmpID) => {
    const response = await api.get(
      `/api/utility/employee-information/get-branch-employees/${Div}/${Freq}/${eRem}/${EmpID}`
    );
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((ee) => ({
        value: ee.EmpID,
        label: ee.Wname.trim(),
      }));

      return result;
    }
    return [];
  };

  //Pending Applications
  const getPendingOBT = async (EmpID, month, year) => {
    const response = await api.get(
      `/api/utility/pending-applications/get-pending-ob/${EmpID}/${month}/${year}`
    );

    const { data } = response;

    if (data.length > 0) {
      const result = data.map((dt) => ({
        ...dt,
      }));

      return result;
    }
    return [];
  };

  const getUneditedOBT = async (EmpID, month, year) => {
    const response = await api.get(
      `/api/utility/pending-applications/get-unedited-ob/${EmpID}/${month}/${year}`
    );
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((dt) => ({
        ...dt,
      }));

      return result;
    }
    return [];
  };

  const getPendingLV = async (EmpID, month, year, type) => {
    const response = await api.get(
      `/api/utility/pending-applications/get-pending-leave/${EmpID}/${month}/${year}/${type}`
    );
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((dt) => ({
        ...dt,
      }));

      return result;
    }
    return [];
  };

  const getTotalEL = async (EmpID, month, year, Division) => {
    let formattedDate = moment(year + "-" + month + "-01").format("YYYY-MM-DD");

    const response = await api.get(
      `/api/utility/dtr-extraction/getTotalEL/${EmpID}/${formattedDate}/${Division}`
    );

    const { data } = response;
    return data;
  };

  const getCRDEditForApproval = async (EmpID) => {
    const response = await api.get(
      `/api/utility/pending-applications/get-crd-edit-for-approval/${EmpID}`
    );
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((dt, index) => ({
        no: index + 1,
        ...dt,
      }));

      return result;
    }
    return [];
  };

  const approveCRDEdit = async (formData) => {
    const response = await api.post(
      `/api/utility/libraries/approve-crd-edit`,
      formData
    );

    return response;
  };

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
