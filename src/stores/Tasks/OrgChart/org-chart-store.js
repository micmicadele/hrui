import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { requestPrintBlob } from "src/services/print/printService";
import { SessionStorage } from "quasar";
import { fillMissingApprovers } from "src/pages/Tasks/OrganizationalChartV2/approverFallback.mjs";
import { findDuplicateChart } from "src/pages/Tasks/OrganizationalChartV2/duplicateChart.mjs";

const storeName = "org-chart-store";

export const useChartStore = defineStore(storeName, () => {
  const getAllOrgs = async (year) => {
    const response = await api.get(`/api/tasks/organizational-chart`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((org, index) => ({
        no: index + 1,
        ...org,
      }));

      return result;
    }
    return [];
  };

  const saveOrganization = async (formData) => {
    if (findDuplicateChart(await getAllOrgs(), formData)) {
      const message =
        "An organizational chart already exists for this branch and department. Please edit the existing chart.";
      const error = new Error(message);
      error.response = { data: { message }, status: 409 };
      throw error;
    }
    const response = await api.post(
      `/api/tasks/organizational-chart/save`,
      formData
    );
    return response;
  };

  const updateOrganization = async (formData, id) => {
    const response = await api.patch(
      `/api/tasks/organizational-chart/update/${id}`,
      formData
    );
    return response;
  };

  const getOrganization = async (id) => {
    const response = await api.get(
      `/api/tasks/organizational-chart/show/${id}`
    );

    return response;
  };

  const getOrganizationalChart = async (
    formData,
    { resolveApprovers = false } = {}
  ) => {
    const response = await api.post(
      `/api/tasks/organizational-chart/fetch-organization-structure`,
      formData
    );

    if (resolveApprovers && Array.isArray(response.data?.cols)) {
      response.data.cols = await fillMissingApprovers(
        response.data.cols,
        async (empid) => {
          const userId = SessionStorage.getItem("auth-store");
          const approvers = await api.get(
            `/api/tasks/approver-enrollment/get/${encodeURIComponent(
              empid
            )}/${encodeURIComponent(userId)}`
          );
          return approvers.data;
        }
      );
    }
    return response.data;
  };

  const getJobDescriptionOfEmployee = async (employee_id) => {
    const response = await api.get(
      `/api/tasks/organizational-chart/show-job-description/${employee_id}`
    );

    const { jd, ee_details } = response.data;

    if (jd.length > 0) {
      const result = jd.map((dt, index) => ({
        ...dt,
      }));

      return {
        name: ee_details.Wname,
        levelid: ee_details.LevelID,
        position: ee_details.Positn,
        job_classification: ee_details.job_classification,
        jd: result,
      };
    }

    return {
      name: "",
      levelid: "",
      position: "",
      job_classification: "",
      jd: [],
    };
  };

  const printOrgChart = async (headuid) => {
    return requestPrintBlob({
      url: `/api/tasks/organizational-chart/print-organizational-chart/${headuid}`,
    });
  };

  const getAllEmployees = async () => {
    const response = await api.get(
      `/api/tasks/organizational-chart/employee-list`
    );

    const { data } = response;

    if (data.length > 0) {
      const result = data.map((org, index) => ({
        label: org.Name,
        value: org,
        ...org,
      }));

      return result;
    }

    return [];
  };

  const deleteOrgChart = async (formData) => {
    const response = await api.post(
      `/api/tasks/organizational-chart/delete-org`,
      formData
    );

    return response;
  };

  return {
    getOrganizationalChart,
    getAllOrgs,
    getJobDescriptionOfEmployee,
    getOrganization,
    saveOrganization,
    updateOrganization,
    printOrgChart,
    getAllEmployees,
    deleteOrgChart,
  };
});
