import { defineStore } from "pinia";
import {
  createLibraryCrudService,
  mapRowsWithSequence,
} from "src/services/library/libraryCrudService";

const storeName = "time-schedule-store";
const timeScheduleService = createLibraryCrudService({
  resourcePath: "time-schedule",
  mapRows: (rows) =>
    mapRowsWithSequence(rows).map((time) => ({
      ...time,
      NDLogOut: time.NextDayLogOut == 1 ? "Yes" : "No",
      FlexiStatus: time.isFlexi == 1 ? "Yes" : "No",
    })),
});

export const useTimeScheduleStore = defineStore(storeName, () => {
  const saveTimeSchedule = (formData) => timeScheduleService.save(formData);

  const getAllTimeSchedule = () => timeScheduleService.fetchList();

  const updateTimeSchedule = (formData, id) =>
    timeScheduleService.update(formData, id);

  const getTimeSchedule = (id) => timeScheduleService.fetchOne(id);

  const updateStatus = (id) =>
    timeScheduleService.patchToPath(
      `/api/libraries/time-schedule/change-status/${id}`,
    );

  return {
    saveTimeSchedule,
    getAllTimeSchedule,
    updateTimeSchedule,
    getTimeSchedule,
    updateStatus,
  };
});
