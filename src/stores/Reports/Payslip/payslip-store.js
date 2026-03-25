import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { requestPrintBlob } from "src/services/print/printService";

const storeName = "payslip";

export const usePayslipStore = defineStore(storeName, () => {
  const print = async (formData, type = "extract") => {
    let route = `/api/reports/payslip/print-batch/${formData.month}/${formData.year}/${formData.division}/${formData.payfreq}/${formData.UserID}`;

    switch (type) {
      case "extract":
        route = `/api/reports/payslip/print-individual/${formData.month}/${formData.year}/${formData.empid}/${formData.UserID}/officer`;
        break;
      default:
        route = `/api/reports/payslip/print-batch/${formData.month}/${formData.year}/${formData.division}/${formData.payfreq}/${formData.UserID}`;
        break;
    }

    return requestPrintBlob({
      url: route,
    });
  };

  const getPayrollCutoffs = async (formData) => {
    const response = await api.post(`/api/reports/payslip/cutoffs`, formData);

    const { data } = response;

    if (data.length > 0) {
      const result = data.map((dt, index) => ({
        ...dt,
      }));

      return result;
    }

    return [];
  };
  return { print, getPayrollCutoffs };
});
