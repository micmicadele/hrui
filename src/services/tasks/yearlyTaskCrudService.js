import { api } from "src/boot/axios";

const mapRowsWithSequence = (rows = []) =>
  rows.map((row, index) => ({
    no: index + 1,
    ...row,
  }));

export const createYearlyTaskCrudService = ({ taskPath }) => {
  const basePath = `/api/tasks/${taskPath}`;

  return {
    save: (formData) => api.post(`${basePath}/save`, formData),
    fetchList: async (year) => {
      const response = await api.get(`${basePath}/${year}`);
      const { data } = response;

      if (data?.length > 0) {
        return mapRowsWithSequence(data);
      }

      return [];
    },
    fetchDetails: (id) => api.get(`${basePath}/get-details/${id}`),
    deleteItem: (id, userId) => api.delete(`${basePath}/delete/${id}/${userId}`),
  };
};
