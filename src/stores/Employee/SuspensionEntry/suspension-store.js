import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "suspension-entry-store";

export const useSuspensionEntryStore = defineStore(storeName, () => {
  const getEmployeesWithViolations = async () => {
    const response = await api.get(
      `/api/employee/suspension-entry/employees-with-violations`
    );
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((EE, index) => ({
        no: index + 1,
        ...EE,
      }));
      return result;
    }
    return [];
  };

  const getSuspensionsForApproval = async (EmpID, is_hr) => {
    let apiRoute = `/api/employee/suspension-entry/non-hr/${EmpID}`;

    switch (true) {
      case is_hr == 1 || is_hr == "1":
        apiRoute = "/api/employee/suspension-entry/";
        break;
      default:
        apiRoute = `/api/employee/suspension-entry/non-hr/${EmpID}`;
        break;
    }

    const response = await api.get(apiRoute);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((EE, index) => ({
        no: index + 1,
        ...EE,
      }));
      return result;
    }
    return [];
  };

  const getViolationsWithSuspensions = async (EmpID) => {
    const response = await api.get(
      `/api/employee/suspension-entry/fetch-suspensions/${EmpID}`
    );
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((EE, index) => ({
        ...EE,
      }));
      return result;
    }
    return [];
  };

  const saveSuspensions = async (formData) => {
    const response = await api.post(
      `/api/employee/suspension-entry/save-suspensions`,
      formData
    );
    return response;
  };

  const getSuspensionDetails = async (headuid) => {
    const response = await api.get(
      `/api/employee/suspension-entry/details/${headuid}`
    );
    return response;
  };

  const deleteSuspension = async (formData) => {
    const response = await api.post(
      `/api/employee/suspension-entry/remove-suspension-date`,
      formData
    );
    return response;
  };

  const tagSuspension = async (id) => {
    const response = await api.post(
      `/api/employee/suspension-entry/tag-suspension/${id}`
    );

    return response;
  };

  const getUnrenderedSuspensions = async (formData) => {
    const response = await api.post(
      `/api/employee/suspension-entry/extract-unrendered-suspensions`,
      formData
    );
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((dt, index) => ({
        ...dt,
      }));
      return result;
    }
    return [];
  };

  const getRenderedSuspensions = async (id) => {
    const response = await api.get(
      `/api/employee/suspension-entry/extract-rendered-suspensions/${id}`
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

  const getForApprovals = async (EmpID) => {
    const response = await api.get(
      `/api/employee/suspension-entry/for-approval/${EmpID}`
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

  const getForApprovalsHRStaff = async (EmpID) => {
    const response = await api.get(
      `/api/employee/suspension-entry/for-approval-staff/${EmpID}`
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

  const approveSuspension = async (formData) => {
    const response = await api.patch(
      `/api/employee/suspension-entry/approve`,
      formData
    );
    return response;
  };
  const markAsRead = async (formData) => {
    const response = await api.patch(
      `/api/employee/suspension-entry/mark-as-read`,
      formData
    );
    return response;
  };
  return {
    getEmployeesWithViolations,
    getViolationsWithSuspensions,
    getSuspensionsForApproval,
    deleteSuspension,
    getSuspensionDetails,
    saveSuspensions,
    getUnrenderedSuspensions,
    tagSuspension,
    getRenderedSuspensions,
    getForApprovals,
    approveSuspension,
    getForApprovalsHRStaff,
    markAsRead,
  };
});
