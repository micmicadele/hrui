import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "time-schedule-store";

export const useTimeScheduleStore = defineStore(storeName, () => {
  const saveTimeSchedule = async (formData) => {
    const response = await api.post(`/api/libraries/time-schedule`, formData);
    return response;
  };

  const getAllTimeSchedule = async () => {
    const response = await api.get(`/api/libraries/time-schedule`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((time) => ({
        ...time,
        NDLogOut: time.NextDayLogOut == 1 ? "Yes" : "No",
        FlexiStatus: time.isFlexi == 1 ? "Yes" : "No",
      }));

      return result;
    }
    return [];
  };

  const updateTimeSchedule = async (formData, id) => {
    const response = await api.patch(
      `api/libraries/time-schedule/${id}`,
      formData
    );
    return response;
  };

  const getTimeSchedule = async (id) => {
    const response = await api.get(`/api/libraries/time-schedule/${id}`);
    return response;
  };

  const updateStatus = async (id) => {
    const response = await api.patch(
      `api/libraries/time-schedule/change-status/${id}`
    );
    return response;
  };

  return {
    saveTimeSchedule,
    getAllTimeSchedule,
    updateTimeSchedule,
    getTimeSchedule,
    updateStatus,
  };
});
