import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "managers-logs-encoding-store";

export const useManagersLogsEncodingStore = defineStore(storeName, () => {
  const getManagers = async (empid, is_hr) => {
    const response = await api.get(
      `/api/utility/managers-logs/get-listed-managers/${empid}/${is_hr}`
    );

    return response;
  };

  const initializeForm = async (formData) => {
    const response = await api.post(
      `/api/utility/managers-logs/initialize-form`,
      formData
    );

    return response;
  };

  const saveData = async (formData) => {
    const response = await api.post(
      `/api/utility/managers-logs/save-logs`,
      formData
    );

    return response;
  };

  return {
    getManagers,
    initializeForm,
    saveData,
  };
});
