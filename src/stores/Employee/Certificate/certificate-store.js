import { defineStore } from "pinia";
import { trainingRecordService } from "src/services/employee/trainingRecordService";

const storeName = "certificate-store";

export const useCertificateStore = defineStore(storeName, () => {
  return {
    getAllTrainings: trainingRecordService.fetchCertificates,
    printCertificate: trainingRecordService.printCertificate,
  };
});
