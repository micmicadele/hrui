import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "department-profiling-store";

export const useDepartmentStore = defineStore(storeName, () => {
  const saveDepartment = async (formData) => {
    const response = await api.post(`/api/libraries/department`, formData);
    return response;
  };

  const getAllDepartments = async () => {
    const response = await api.get(`/api/libraries/department`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((dept, index) => ({
        no: index + 1,
        ...dept,
      }));

      return result;
    }
    return [];
  };

  const updateDepartment = async (formData, id) => {
    const response = await api.patch(
      `api/libraries/department/${id}`,
      formData
    );
    return response;
  };

  const getDepartment = async (id) => {
    const response = await api.get(`/api/libraries/department/${id}`);
    return response;
  };

  return {
    saveDepartment,
    getAllDepartments,
    updateDepartment,
    getDepartment,
  };
});
