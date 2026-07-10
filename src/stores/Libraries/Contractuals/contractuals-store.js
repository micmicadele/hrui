import { defineStore } from "pinia";
import {
  extractContractualTimeLogs,
  fetchAllContractuals,
  fetchContractual,
  saveContractual,
  tagContractualAsInactive,
} from "src/services/library/contractualService";

const storeName = "contractuals-profiling-store";

export const useContractualsStore = defineStore(storeName, () => {
  const getAllContractuals = () => fetchAllContractuals();

  const saveData = (formData) => saveContractual(formData);

  const getData = (id) => fetchContractual(id);

  const tagAsInactive = (id) => tagContractualAsInactive(id);

  const extractTimeLogs = (formData) => extractContractualTimeLogs(formData);

  return {
    extractTimeLogs,
    getAllContractuals,
    tagAsInactive,
    saveData,
    getData,
  };
});
