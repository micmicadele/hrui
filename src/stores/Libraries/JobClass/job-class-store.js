import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "job-class-profiling-store";

export const useJobClassStore = defineStore(storeName, () => {
  const saveJobClass = async (formData) => {
    const response = await api.post(`/api/libraries/job-class`, formData);
    return response;
  };

  const getAllJobClass = async () => {
    const response = await api.get(`/api/libraries/job-class`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((jc, index) => ({
        no: index + 1,
        ...jc,
      }));

      return result;
    }
    return [];
  };

  const getJobClass = async (id) => {
    const response = await api.get(`/api/libraries/job-class/${id}`);
    return response;
  };

  return {
    saveJobClass,
    getAllJobClass,
    getJobClass,
  };
});
