import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { requestPrintBlob } from "src/services/print/printService";

const storeName = "awardees-extractor-store";

export const useAwardeeExtractor = defineStore(storeName, () => {
  const extractDetails = async (formData) => {
    let route = "";

    switch (true) {
      case formData.type == "attendance":
        route = `best-in-attendance/${formData.quarter}/${formData.year}/${formData.brcode}`;
        break;

      case formData.type == "service":
        route = `service-year-awardees/${formData.year}`;
        break;

      case formData.type == "birthday":
        route = `birthday-celebrants/${formData.month}`;
        break;
    }

    return requestPrintBlob({
      url: `/api/reports/awards/${route}/${formData.UserID}`,
    });
  };
  return { extractDetails };
});
