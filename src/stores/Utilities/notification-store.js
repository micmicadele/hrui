import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "notification-store";

export const useNotificationStore = defineStore(storeName, () => {
  const getNotifications = async (empid) => {
    const response = await api.get(
      `/api/utility/libraries/notifications/${empid}`
    );
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((notif, index) => ({
        no: index + 1,
        ...notif,
      }));

      return result;
    }
    return [];
  };
  // const getNotifDetails = async (empid, type) => {
  //   const response = await api.get(
  //     `/api/utility/libraries/notifications/dashboard/${empid}/${type}`
  //   );

  //   const { data } = response;

  //   if (data.length > 0) {
  //     const result = data.map((notif, index) => ({
  //       no: index + 1,
  //       ...notif,
  //     }));

  //     return result;
  //   }
  //   return [];
  // };

  const markNotificationsAsRead = async (empid) => {
    const response = await api.get(
      `/api/utility/libraries/notifications/read/${empid}`
    );

    return response;
  };

  const markNotificationTransactionAsRead = async (formData) =>
    api.post(`/api/utility/libraries/notifications/read-transaction`, formData);

  const syncDailyFinalizedEvaluationNotifications = async ({ date, EmpID }) =>
    api.post(`/api/utility/libraries/notifications/finalized-evaluations`, {
      date,
      EmpID,
    });

  return {
    getNotifications,
    // getNotifDetails,
    markNotificationsAsRead,
    markNotificationTransactionAsRead,
    syncDailyFinalizedEvaluationNotifications,
  };
});
