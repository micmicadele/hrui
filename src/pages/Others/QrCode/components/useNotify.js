import { useQuasar } from "quasar";

export const useNotify = () => {
  const $q = useQuasar();

  const showNotify = (type, message) => {
    $q.notify({
      type: type,
      message: message,
      timeout: 2000,
      progress: true,
    });
  };

  return {
    showNotify,
  };
};
