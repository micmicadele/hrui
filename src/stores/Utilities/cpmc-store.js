import { api } from "src/boot/axios";
import { defineStore } from "pinia";
import { useQuasar } from "quasar";

export const useCPMCStore = defineStore("CPMCStore", () => {

const $q = useQuasar();
  const uploadEmployee = async (formdata) => {
    try {
      const {status, data} = await api.post("/api/extract-excel/cpmc-ees", formdata);
      return $q.notify({ type: status == 400 ? "negative" : "positive", message: data.message })
    } catch (e) {
      $q.notify({ type: "negative", message: e })
    }
  };

  const uploadLogs = async (formdata) => {
    try {
      const { status, data } = await api.post("/api/extract-excel/cpmc-logs", formdata);
      return $q.notify({ type: status == 400 ? "negative" : "positive", message: data.message })
    } catch (e) {
      $q.notify({ type: "negative", message: e })
    }
  };

  return { uploadEmployee, uploadLogs };
});
