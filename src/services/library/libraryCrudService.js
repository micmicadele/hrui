import { api } from "src/boot/axios";

export const mapRowsWithSequence = (rows = []) =>
  rows.map((row, index) => ({
    no: index + 1,
    ...row,
  }));

export const createLibraryCrudService = ({
  resourcePath,
  mapRows = mapRowsWithSequence,
}) => ({
  save: (formData) => api.post(`/api/libraries/${resourcePath}/save`, formData),

  postToPath: (path, formData) => api.post(path, formData),

  fetchList: async () => {
    const response = await api.get(`/api/libraries/${resourcePath}`);
    const { data } = response;

    if (data?.length > 0) {
      return mapRows(data);
    }

    return [];
  },

  fetchListFromPath: async (path) => {
    const response = await api.get(path);
    const { data } = response;

    if (data?.length > 0) {
      return mapRows(data);
    }

    return [];
  },

  update: (formData, id) =>
    api.patch(`api/libraries/${resourcePath}/update/${id}`, formData),

  patchToPath: (path, formData = null) => api.patch(path, formData),

  fetchOne: (id) => api.get(`/api/libraries/${resourcePath}/${id}`),

  fetchOneFromPath: (path) => api.get(path),

  remove: (id) => api.delete(`/api/libraries/${resourcePath}/${id}`),

  removeFromPath: (path) => api.delete(path),
});
