import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "holiday-profiling-store";

export const useHolidayProfilingStore = defineStore(storeName, () => {
  const saveHoliday = async (formData) => {
    const response = await api.post(`/api/libraries/holiday`, formData);
    return response;
  };

  const getAllHolidays = async () => {
    const response = await api.get(`/api/libraries/holiday`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((holiday, index) => ({
        no: index + 1,
        branch_name: holiday.Branch ? holiday.Branch : "National Holiday",
        ...holiday,
      }));

      return result;
    }
    return [];
  };

  return {
    saveHoliday,
    getAllHolidays,
  };
});
