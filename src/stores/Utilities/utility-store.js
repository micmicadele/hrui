import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "utility-store";

export const useUtilityStore = defineStore(storeName, () => {
  const getAllBranches = async () => {
    const response = await api.get(`/api/utility/libraries/branches`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((br, index) => ({
        no: index + 1,
        ...br,
      }));

      return result;
    }
    return [];
  };

  const getCutoffs = async () => {
    const response = await api.get(`/api/utility/attendance/cutoffs`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((cutoffs, index) => ({
        no: index + 1,
        ...cutoffs,
      }));

      return result;
    }
    return [];
  };

  const getActiveEmployees = async () => {
    const response = await api.get(`/api/utility/employees/active`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((ee, index) => ({
        no: index + 1,
        ...ee,
      }));

      return result;
    }
    return [];
  };

  return {
    getAllBranches,
    getActiveEmployees,
    getCutoffs,
  };
});
