import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import {
  makeDateReadableBasic,
  newTimeForMonitoring,
} from "src/hooks/dateTimeFormatter";

const storeName = "contractuals-profiling-store";

export const useContractualsStore = defineStore(storeName, () => {
  const getAllContractuals = async () => {
    const response = await api.get("/api/libraries/contractuals");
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

  const saveData = async (formData) => {
    const response = await api.post(`/api/libraries/contractuals`, formData);
    return response;
  };

  const getData = async (id) => {
    const response = await api.get(`/api/libraries/contractuals/${id}`);
    return response;
  };

  const tagAsInactive = async (id) => {
    const response = await api.patch(
      `/api/libraries/contractuals/change-status/${id}`
    );
    return response;
  };

  const extractTimeLogs = async (formData) => {
    if (formData.reporttype == "print") {
      const response = await api.post(
        `/api/libraries/contractuals/extract-logs`,
        formData,
        {
          responseType: "blob",
          headers: {
            Accept: "application/pdf",
          },
        }
      );

      const { data } = response;

      const blob = new Blob([data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);

      return url;
    } else {
      const response = await api.post(
        `/api/libraries/contractuals/extract-logs`,
        formData
      );

      const { head, logs } = response.data;

      if (logs?.length > 0) {
        const result = logs.map((dt, index) => ({
          employeeid: head?.empid,
          name: head?.fullname,
          ...(head?.type === "sec"
            ? dt
            : {
                date: makeDateReadableBasic(dt.trdate),
                in1: dt.in1 ? newTimeForMonitoring(dt.in1) : "-- : --",
                out1: dt.out1 ? newTimeForMonitoring(dt.out1) : "-- : --",
                in2: dt.in2 ? newTimeForMonitoring(dt.in2) : "-- : --",
                out2: dt.out2 ? newTimeForMonitoring(dt.out2) : "-- : --",
              }),
        }));

        return result;
      }
      return [];
    }
  };

  return {
    extractTimeLogs,
    getAllContractuals,
    tagAsInactive,
    saveData,
    getData,
  };
});
