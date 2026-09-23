import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "supporting-docs-store";

export const useSupportingDocsStore = defineStore(storeName, () => {
  const saveDetails = async (formData) => {
    const response = await api.post(
      `api/employee/leave-supporting-documents/save`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return response;
  };

  const fetchDashboard = async (empid, is_hr) => {
    const response = await api.get(
      `api/employee/leave-supporting-documents/dashboard/${empid}/${is_hr}`
    );
    return response;
  };

  const fetchDocTypes = async () => {
    const response = await api.get(
      `api/employee/leave-supporting-documents/doc-types`
    );
    return response;
  };

  return {
    saveDetails,
    fetchDashboard,
    fetchDocTypes,
  };
});
