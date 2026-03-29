import { defineStore } from "pinia";
import {
  createLibraryCrudService,
  mapRowsWithSequence,
} from "src/services/library/libraryCrudService";

const storeName = "holiday-profiling-store";
const holidayService = createLibraryCrudService({
  resourcePath: "holiday",
  mapRows: (rows) =>
    mapRowsWithSequence(rows).map((holiday) => ({
      branch_name: holiday.Branch ? holiday.Branch : "National Holiday",
      ...holiday,
    })),
});

export const useHolidayProfilingStore = defineStore(storeName, () => {
  const saveHoliday = (formData) => holidayService.save(formData);

  const updateHoliday = (formData, id) => holidayService.update(formData, id);

  const getHoliday = (id) =>
    holidayService.fetchOneFromPath(`/api/libraries/holiday/get-holiday/${id}`);

  const loadLegalHolidays = () =>
    holidayService.postToPath(`/api/libraries/holiday/load-holidays`);

  const deleteHoliday = (EmpID, id) =>
    holidayService.removeFromPath(`/api/libraries/holiday/${EmpID}/${id}`);

  const getAllHolidays = (year) =>
    holidayService.fetchListFromPath(`/api/libraries/holiday/${year}`);

  return {
    saveHoliday,
    getAllHolidays,
    getHoliday,
    updateHoliday,
    deleteHoliday,
    loadLegalHolidays,
  };
});
