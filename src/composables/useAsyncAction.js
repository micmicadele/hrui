import { useQuasar } from "quasar";

const DEFAULT_ERROR_MESSAGE = "Something went wrong. Please try again.";

const resolveMessage = (message, payload) =>
  typeof message === "function" ? message(payload) : message;

export const useAsyncAction = () => {
  const $q = useQuasar();

  const notifySuccess = (message) => {
    if (!message) {
      return;
    }

    $q.notify({
      type: "positive",
      message,
    });
  };

  const notifyError = (error, fallbackMessage = DEFAULT_ERROR_MESSAGE) => {
    const message =
      error?.response?.data?.message ||
      error?.message ||
      resolveMessage(fallbackMessage, error) ||
      DEFAULT_ERROR_MESSAGE;

    $q.notify({
      type: "negative",
      message,
    });
  };

  const runAsync = async (action, options = {}) => {
    const {
      loadingRef,
      successMessage,
      errorMessage = DEFAULT_ERROR_MESSAGE,
      onSuccess,
      onError,
    } = options;

    if (loadingRef) {
      loadingRef.value = true;
    }

    try {
      const result = await action();

      notifySuccess(resolveMessage(successMessage, result));

      if (onSuccess) {
        await onSuccess(result);
      }

      return result;
    } catch (error) {
      if (errorMessage !== false) {
        notifyError(error, resolveMessage(errorMessage, error));
      }

      if (onError) {
        await onError(error);
      }

      throw error;
    } finally {
      if (loadingRef) {
        loadingRef.value = false;
      }
    }
  };

  return {
    notifyError,
    notifySuccess,
    runAsync,
  };
};
