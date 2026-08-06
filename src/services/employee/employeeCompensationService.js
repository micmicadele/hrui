import { SessionStorage } from "quasar";
import { apiClient } from "src/services/api/client";
import { requestPrintBlob } from "src/services/print/printService";
import { toArray } from "src/utils/listTransformers";

const getHrEmployeeId = () => SessionStorage.getItem("hr_emp_id");

const PRO_RATE_ROUTES = {
  dashboard: "dashboard",
  show: "show",
  fetch: "fetch",
  save: "save",
  "upload-excel": "upload-excel",
  report: "print",
  delete: "remove-data",
};

const resolveProRateRoute = (type) => {
  const route = PRO_RATE_ROUTES[type];

  if (!route) {
    return null;
  }

  return `api/employee/pro-rate/${route}`;
};

export const salaryEntryService = {
  fetchEmployees: async () => {
    const { data } = await apiClient.get(`api/employee/salary-information`);
    return toArray(data);
  },

  fetchSalaryInfo: async (employeeId) => {
    const { data } = await apiClient.get(
      `api/employee/salary-information/view/${employeeId}`
    );

    return data;
  },

  fetchEditableSalaryInfo: async (employeeId) => {
    const { data } = await apiClient.get(
      `api/employee/salary-information/edit/${employeeId}`
    );

    return data;
  },

  saveSalary: async (formData, employeeId) => {
    const { data } = await apiClient.patch(
      `api/employee/salary-information/update/${employeeId}`,
      formData
    );

    return data;
  },

  uploadExcelFile: (formData) =>
    apiClient.post(
      `/api/employee/salary-information/upload-excel-file`,
      formData
    ),
};

export const proRateService = {
  fetchData: (formData, type) => {
    const url = resolveProRateRoute(type);

    if (!url) {
      return Promise.resolve();
    }

    return apiClient.post(url, {
      ...formData,
      UserID: getHrEmployeeId(),
    });
  },

  submitForm: (formData, type) => {
    const url = resolveProRateRoute(type);

    if (!url) {
      return Promise.resolve();
    }

    return apiClient.post(url, {
      ...formData,
      UserID: getHrEmployeeId(),
    });
  },

  printReport: (formData, type) => {
    const url = resolveProRateRoute(type);

    if (!url) {
      return Promise.resolve();
    }

    return requestPrintBlob({
      method: "post",
      url,
      data: {
        ...formData,
        UserID: getHrEmployeeId(),
      },
    });
  },
};
