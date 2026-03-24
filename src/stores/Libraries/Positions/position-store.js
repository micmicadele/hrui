import { defineStore } from "pinia";
import { requestPrintBlob } from "src/services/print/printService";
import { createLibraryCrudService } from "src/services/library/libraryCrudService";

const storeName = "position-profiling-store";
const positionService = createLibraryCrudService({
  resourcePath: "position",
});

export const usePositionStore = defineStore(storeName, () => {
  const savePositions = (formData) => positionService.save(formData);

  const getAllPositions = () => positionService.fetchList();

  const updatePosition = (formData, id) =>
    positionService.update(formData, id);

  const getPosition = (id) => positionService.fetchOne(id);

  const printPositionDetails = async (position_id) => {
    return requestPrintBlob({
      url: `/api/tasks/employee-evaluation/print-job-description/${position_id}`,
    });
  };

  const uploadExcelFile = (formData) =>
    positionService.postToPath(`/api/libraries/position/upload-positions`, formData);

  return {
    printPositionDetails,
    savePositions,
    getAllPositions,
    updatePosition,
    getPosition,
    uploadExcelFile,
  };
});
