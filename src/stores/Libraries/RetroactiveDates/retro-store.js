import { defineStore } from "pinia";
import { createLibraryCrudService } from "src/services/library/libraryCrudService";

const storeName = "backdated-filing-request-enrollment-store";
const retroactiveService = createLibraryCrudService({
  resourcePath: "retroactive-dates",
});

export const useRetroactiveStore = defineStore(storeName, () => {
  const getDashboard = () =>
    retroactiveService.fetchListFromPath(`/api/libraries/retroactive-dates`);

  const saveEntry = (formData) =>
    retroactiveService.postToPath(
      `/api/libraries/retroactive-dates/save`,
      formData
    );

  const cancelEntry = (formData) =>
    retroactiveService.postToPath(
      `/api/libraries/retroactive-dates/cancel`,
      formData
    );

  const showDetails = (id) => {
    return retroactiveService.fetchOneFromPath(
      `/api/libraries/retroactive-dates/${id}`
    );
  };

  const getForApproval = (empid) =>
    retroactiveService.fetchListFromPath(
      `/api/libraries/retroactive-dates/for-approval/${empid}`
    );

  const approveRetroactiveDate = (formData) =>
    retroactiveService.postToPath(
      `/api/libraries/retroactive-dates/approval-of-requests`,
      formData
    );
  return {
    getForApproval,
    getDashboard,
    saveEntry,
    cancelEntry,
    showDetails,
    approveRetroactiveDate,
  };
});
