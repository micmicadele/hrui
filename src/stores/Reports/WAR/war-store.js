import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { requestPrintBlob } from "src/services/print/printService";

const storeName = "war-store";

export const useWarStore = defineStore(storeName, () => {
  const printReports = async (formData) => {
    let route = "";

    switch (true) {
      case formData.type == "individual":
        route = `individual/${formData.date_from}/${formData.date_to}/${formData.Employee}`;
        break;

      case formData.type == "department":
        route = `department/${formData.date_from}/${formData.date_to}/${formData.Department}/${formData.Branches}`;
        break;
    }

    return requestPrintBlob({
      url: `/api/reports/weekly-accomp-report/print/${route}/${formData.UserID}`,
    });
  };

  const saveWAR = async (formData) => {
    const response = await api.post(
      `/api/reports/weekly-accomp-report/save`,
      formData
    );
    return response;
  };

  const getDetails = async (empid, trdate) => {
    const response = await api.get(
      `/api/reports/weekly-accomp-report/show/${empid}/${trdate}`
    );

    return response;
  };

  return { printReports, saveWAR, getDetails };
});
