import { defineStore } from "pinia";
import {
  fetchAttendanceEmployeeInformation,
  fetchManagersAttendanceOptions,
} from "src/services/utility/attendanceDataService";

const storeName = "managers-attendance-data-store";

export const useManagersAttendanceDataStore = defineStore(storeName, () => {
  // Employee Info
  const getEmployeeInformation = async (EmpID) =>
    fetchAttendanceEmployeeInformation(EmpID);

  const getAllManagers = async () => fetchManagersAttendanceOptions();

  return {
    getAllManagers,
    getEmployeeInformation,
  };
});
