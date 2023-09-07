import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { SessionStorage } from "quasar";
import { ref } from "vue";

const storeName = "auth";
export const useAuthStore = defineStore(storeName, () => {
  // STATES
  const currentUser = ref(null);

  const login = async (empid) => {
    const response = await api.get(`/api/init/getUAC/${empid}`);
    if (response.data.message == "Log in Success") {
      let uac = { ...response.data.uac };

      currentUser.value = uac;

      SessionStorage.set(storeName, empid);
      return response.data.uac;
    }
  };

  const isLoggedIn = () => {
    if (SessionStorage.getItem(storeName) != null) {
      currentUser.value = SessionStorage.getItem(storeName);
    }
    return (
      currentUser.value != null || SessionStorage.getItem(storeName) != null
    );
  };

  return {
    login,
    isLoggedIn,
  };
});
