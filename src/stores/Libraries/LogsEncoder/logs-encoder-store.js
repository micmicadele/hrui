import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "logs-encoder-profiling-store";

export const useLogsEncoderStore = defineStore(storeName, () => {
  const saveLogsEncoder = async (formData) => {
    const response = await api.post(`/api/libraries/logs-encoder`, formData);
    return response;
  };

  const getAllLogsEncoder = async () => {
    const response = await api.get(`/api/libraries/logs-encoder`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((LogsEncoder, index) => ({
        no: index + 1,
        ...LogsEncoder,
      }));

      return result;
    }
    return [];
  };

  const updateLogsEncoder = async (formData, id) => {
    const response = await api.patch(
      `api/libraries/logs-encoder/${id}`,
      formData
    );
    return response;
  };

  const getLogsEncoder = async (id) => {
    const response = await api.get(`/api/libraries/logs-encoder/${id}`);
    return response;
  };

  const deleteLogsEncoder = async (id) => {
    const response = await api.delete(`/api/libraries/logs-encoder/${id}`);
    return response;
  };

  const fetchManagers = async (id, is_hr) => {
    const response = await api.get(
      `/api/libraries/logs-encoder/${id}/${is_hr}`
    );
    return response;
  };
  return {
    saveLogsEncoder,
    getAllLogsEncoder,
    updateLogsEncoder,
    getLogsEncoder,
    fetchManagers,
    deleteLogsEncoder,
  };
});
