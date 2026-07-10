import { defineStore } from "pinia";
import { trainingRecordService } from "src/services/employee/trainingRecordService";

const storeName = "training-bond-store";

export const useTrainingBondStore = defineStore(storeName, () => {
  return {
    saveTrainingBond: trainingRecordService.saveBond,
    getAllBonds: (EmpID, is_hr, year) =>
      trainingRecordService.fetchBonds({
        empId: EmpID,
        isHr: is_hr,
        year,
      }),
    removeBond: trainingRecordService.removeBond,
    printBond: trainingRecordService.printBond,
    getBondDetails: trainingRecordService.fetchBondDetails,
  };
});
