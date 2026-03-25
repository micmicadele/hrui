import { defineStore } from "pinia";
import { fetchEmployeeInformation } from "src/services/utility/employeeLookupService";
import { fetchReferenceData } from "src/services/utility/referenceDataService";

const storeName = "evaluation-data-fetching-store";

export const useEvalDataFetch = defineStore(storeName, () => {
  // Employee Info
  const getEmployeeInformation = async (EmpID) =>
    fetchEmployeeInformation(EmpID);

  const getAllManagers = async () => {
    const managers = await fetchReferenceData("managers");

    if (managers.length > 0) {
      const result = managers.map((ee) => ({
        value: ee.EmpID,
        label: (ee.wname ?? ee.Wname ?? "").trim(),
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
