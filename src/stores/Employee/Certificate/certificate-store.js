import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { requestPrintBlob } from "src/services/print/printService";

const storeName = "certificate-store";

export const useCertificateStore = defineStore(storeName, () => {
  const getAllTrainings = async (year, empid) => {
    const response = await api.get(
      `/api/employee/certificate/${year}/${empid}`
    );
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((dt, index) => ({
        no: index + 1,
        ...dt,
      }));

      return result;
    }
    return [];
  };

  const printCertificate = async (event_id, empid) => {
    return requestPrintBlob({
      url: `/api/employee/certificate/print/${event_id}/${empid}`,
    });
  };

  return {
    getAllTrainings,
    printCertificate,
  };
});
