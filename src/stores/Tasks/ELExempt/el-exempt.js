import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "el-exemption-store";

export const useELExemptionStore = defineStore(storeName, () => {
  const saveELExemption = async (formData) => {
    const response = await api.post(`/api/tasks/el-exemption/save`, formData);
    return response;
  };

  const getAllELExemption = async () => {
    const response = await api.get(`/api/tasks/el-exemption/`);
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

  const getELExemption = async (id) => {
    const response = await api.get(`/api/tasks/el-exemption/show/${id}`);
    return response;
  };

  const cancelELExemption = async (id, UserID) => {
    const response = await api.delete(
      `/api/tasks/el-exemption/delete/${id}/${UserID}`
    );

    return response;
  };

  return {
    saveELExemption,
    getAllELExemption,
    getELExemption,
    cancelELExemption,
  };
});
