import { defineStore } from "pinia";
import {
  generateInternCertificates,
  extractContractualTimeLogs,
  fetchAllContractuals,
  fetchContractual,
  saveContractual,
  saveOvertime,
  tagContractualAsInactive,
} from "src/services/library/contractualService";

const storeName = "contractuals-profiling-store";

export const useContractualsStore = defineStore(storeName, () => {
  const getAllContractuals = () => fetchAllContractuals();

  const saveData = (formData) => saveContractual(formData);

  const getData = (id) => fetchContractual(id);

  const tagAsInactive = (id) => tagContractualAsInactive(id);

  const extractTimeLogs = (formData) => extractContractualTimeLogs(formData);

  const generateCertificate = (formData) => {
    return generateInternCertificates(formData);
  };

  const fileOvertime = (formData) => saveOvertime(formData);

  return {
    generateCertificate,
    extractTimeLogs,
    getAllContractuals,
    tagAsInactive,
    saveData,
    getData,
    fileOvertime,
  };
});
