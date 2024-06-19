import { defineStore } from "pinia";
import { api } from "src/boot/axios";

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

  const getJobDescriptionOfEmployee = async (employee_id) => {
    const response = await api.get(
      `/api/tasks/organizational-chart/show-job-description/${employee_id}`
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
  return {
    getAllOrgs,
    getJobDescriptionOfEmployee,
    getOrganization,
    saveOrganization,
    updateOrganization,
  };
});
