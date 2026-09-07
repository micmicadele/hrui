import { defineStore } from "pinia";
import { coeService } from "src/services/employee/employeeAdminService";

const storeName = "coe-store";

export const useCOEStore = defineStore(storeName, () => {
  const saveCOE = (formData) => coeService.save(formData);

  const updateCOE = (formData, id) => coeService.update(formData, id);

  const getCOEDetails = (id) => coeService.fetchDetails(id);

  const printCOE = (id, empid) => coeService.print(id, empid);

  const getAllCOE = () => coeService.fetchAll();

  const getCOEByRequestor = (id) => coeService.fetchByRequestor(id);

  const fetchForApproval = (empid) => coeService.fetchForApproval(empid);

  const approveFilings = (formData) => coeService.approveFilings(formData);
  return {
    saveCOE,
    getAllCOE,
    updateCOE,
    getCOEDetails,
    printCOE,
    getCOEByRequestor,
    fetchForApproval,
    approveFilings,
  };
});
