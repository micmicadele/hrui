import { defineStore } from "pinia";
import { SessionStorage } from "quasar";
import { api } from "src/boot/axios";
import { requestPrintBlob } from "src/services/print/printService";

const storeName = "proRate";

export const useProRateStore = defineStore(storeName, () => {
  const baseURL = "api/employee/pro-rate";
  const emp_id = SessionStorage.getItem("hr_emp_id");

  const printReport = async (formData, type) => {
    let route = "";

    if (type == "") {
      return;
    }

    formData.UserID = emp_id;

    switch (type) {
      case "report":
        route = "print";
        break;
    }

    return requestPrintBlob({
      method: "post",
      url: `${baseURL}/${route}`,
      data: formData,
    });
  };

  const fetchData = async (formData, type) => {
    let route = "";

    if (type == "") {
      return;
    }

    formData.UserID = emp_id;

    switch (type) {
      case "dashboard":
        route = "dashboard";
        break;
      case "show":
        route = "show";
        break;
      case "fetch":
        route = "fetch";
        break;
    }

    const response = await api.post(`${baseURL}/${route}`, formData);

    return response;
  };
  //
  const submitForm = async (formData, type) => {
    let route = "";

    if (type == "") {
      return;
    }

    formData.UserID = emp_id;

    switch (type) {
      case "save":
        route = "save";
        break;
      case "upload-excel":
        route = "upload-excel";
        break;
    }

    const response = await api.post(`${baseURL}/${route}`, formData);

    return response;
  };

  return { fetchData, submitForm, printReport };
});
