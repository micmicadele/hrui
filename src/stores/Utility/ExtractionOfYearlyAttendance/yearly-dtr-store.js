import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "yearly-summary-of-attendance-store";

export const useYearlyAttendanceStore = defineStore(storeName, () => {
  const extractDTR = async (formData) => {
    const response = await api.post(
      `/api/utility/dtr/finalizeYearlySummary`,
      formData
    );
    return response;
  };

  const getDetails = async (year) => {
    const response = await api.get(`/api/utility/dtr/yearlySummary/${year}`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((summ, index) => ({
        no: index + 1,
        ...summ,
      }));

      return result;
    }
    return [];
  };

  const generateExcel = async (formData) => {
    const response = await api.post(`/api/utility/dtr/generateExcel`, formData);
    const { data } = response;

    if (data["ho"].length > 0 || data["branch"].length > 0) {
      // if (formData.pay_freq == "Monthly") {
      //   const br = data["branch"].map((summ, index) => ({
      //     EmpID: summ.EmpID,
      //     name: summ.name,
      //     payco: summ.payco,
      //     basic_salary: summ.basic_salary,
      //     division: summ.division,
      //     date_hired: summ.date_hired,
      //     pay_freq: summ.pay_freq,
      //     absences: summ.absences,
      //     total_suspensions: summ.total_suspensions,
      //   }));

      //   const ho = data["ho"].map((summ, index) => ({
      //     EmpID: summ.EmpID,
      //     name: summ.name,
      //     payco: summ.payco,
      //     basic_salary: summ.basic_salary,
      //     division: summ.division,
      //     date_hired: summ.date_hired,
      //     pay_freq: summ.pay_freq,
      //     absences: summ.absences,
      //     total_suspensions: summ.total_suspensions,
      //   }));

      //   return { branch: br, ho: ho };
      // } else {
      const br = data["branch"].map((summ, index) => {
        const { total_suspensions, absences, ...rest } = summ;
        return rest;
      });

      const ho = data["ho"].map((summ, index) => {
        const { total_suspensions, absences, ...rest } = summ;
        return rest;
      });
      return { branch: br, ho: ho };
      // }
    }
    return { branch: [], ho: [] };
  };

  return {
    extractDTR,
    getDetails,
    generateExcel,
  };
});
