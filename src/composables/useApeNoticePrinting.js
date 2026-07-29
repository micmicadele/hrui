import { usePrintBlob } from "src/composables/usePrintBlob";
import { useAsyncAction } from "src/composables/useAsyncAction";
import { useAPEStore } from "src/stores/Tasks/APE/ape-store";

const buildNoticeTitle = (empId, year) =>
  `NOTICE_OF_FOLLOW_UP_${empId}_${year}`;

export const useApeNoticePrinting = () => {
  const apeStore = useAPEStore();
  const { openBlobUrl } = usePrintBlob();
  const { notifyError } = useAsyncAction();

  const printNotice = async ({
    empId,
    year,
    loadingRef,
    errorMessage = "Failed to generate APE notice.",
  }) => {
    if (loadingRef) {
      loadingRef.value = true;
    }

    try {
      const response = await apeStore.printNoticeForAPE({
        EmpID: empId,
        year,
      });

      openBlobUrl(response, buildNoticeTitle(empId, year));
      return response;
    } catch (error) {
      notifyError(error, errorMessage);
      return null;
    } finally {
      if (loadingRef) {
        loadingRef.value = false;
      }
    }
  };

  return {
    printNotice,
  };
};
