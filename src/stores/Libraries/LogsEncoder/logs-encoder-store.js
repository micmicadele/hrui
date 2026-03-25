import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { createLibraryCrudService } from "src/services/library/libraryCrudService";

const storeName = "logs-encoder-profiling-store";
const logsEncoderService = createLibraryCrudService({
  resourcePath: "logs-encoder",
});

export const useLogsEncoderStore = defineStore(storeName, () => {
  const saveLogsEncoder = (formData) => logsEncoderService.save(formData);

  const getAllLogsEncoder = () => logsEncoderService.fetchList();

  const updateLogsEncoder = (formData, id) =>
    logsEncoderService.update(formData, id);

  const getLogsEncoder = (id) => logsEncoderService.fetchOne(id);

  const deleteLogsEncoder = (id) => logsEncoderService.remove(id);

  const fetchManagers = async (id, is_hr) => {
    const response = await api.get(
      `/api/libraries/logs-encoder/${id}/${is_hr}`
    );
    return response;
  };
  return {
    saveLogsEncoder,
    getAllLogsEncoder,
    updateLogsEncoder,
    getLogsEncoder,
    fetchManagers,
    deleteLogsEncoder,
  };
});
