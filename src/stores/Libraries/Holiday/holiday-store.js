import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "holiday-profiling-store";

export const useHolidayProfilingStore = defineStore(storeName, () => {
  const saveHoliday = async (formData) => {
    const response = await api.post(`/api/libraries/holiday`, formData);
    return response;
  };

  const updateHoliday = async (formData, id) => {
    const response = await api.patch(`api/libraries/holiday/${id}`, formData);
    return response;
  };

  const getHoliday = async (id) => {
    const response = await api.get(`/api/libraries/holiday/get-holiday/${id}`);
    return response;
  };

  const loadLegalHolidays = async () => {
    const response = await api.post(`/api/libraries/holiday/load-holidays`);
    return response;
  };

  const deleteHoliday = async (EmpID, id) => {
    const response = await api.delete(`/api/libraries/holiday/${EmpID}/${id}`);
    return response;
  };

  const getAllHolidays = async (year) => {
    const response = await api.get(`/api/libraries/holiday/${year}`);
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
    getHoliday,
    updateHoliday,
    deleteHoliday,
    loadLegalHolidays,
  };
});
