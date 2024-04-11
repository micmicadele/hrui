import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "evaluation-data-fetching-store";

export const useEvalDataFetch = defineStore(storeName, () => {
  // Employee Info
  const getEmployeeInformation = async (EmpID) => {
    const response = await api.get(
      `/api/utility/employee-information/get-employee-information/${EmpID}`
    );

    return response;
  };

  const getAllManagers = async () => {
    const response = await api.get(`/api/utility/libraries/managers`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((ee) => ({
        value: ee.EmpID,
        label: ee.wname.trim(),
      }));

      return result;
    }
    return [];
  };

  return {
    getAllManagers,
    getEmployeeInformation,
  };
});
