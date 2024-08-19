import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "temporary-branch-assignment-store";

export const useBranchAssignmentStore = defineStore(storeName, () => {
  const save = async (formData) => {
    const response = await api.post(
      `/api/employee/temporary-branch-assignment/save`,
      formData
    );
    return response;
  };

  const update = async (formData, id) => {
    const response = await api.patch(
      `api/employee/temporary-branch-assignment/update/${id}`,
      formData
    );
    return response;
  };

  const get = async (id) => {
    const response = await api.get(
      `/api/employee/temporary-branch-assignment/show/${id}`
    );
    return response;
  };

  const deleteData = async (id) => {
    const response = await api.delete(
      `/api/employee/temporary-branch-assignment/delete/${id}`
    );
    return response;
  };

  const tagData = async (id, end_date) => {
    const response = await api.patch(
      `/api/employee/temporary-branch-assignment/tag-data/${id}/${end_date}`
    );
    return response;
  };

  const getAll = async (type, params) => {
    let api_route = `/api/employee/temporary-branch-assignment/hr/${params.year}`;

    switch (type) {
      case 1:
        api_route = `/api/employee/temporary-branch-assignment/hr/${params.year}`;
        break;
      case 0:
        api_route = `/api/employee/temporary-branch-assignment/non-hr/${params.year}/${params.UserID}`;
        break;
    }

    const response = await api.get(api_route);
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

  return {
    get,
    save,
    update,
    getAll,
    tagData,
    deleteData,
  };
});
