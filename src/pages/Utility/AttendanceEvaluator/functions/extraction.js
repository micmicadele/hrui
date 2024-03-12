import { useQuasar } from "quasar";
import { useExtractDtrFetch } from "src/stores/Utility/Evaluator/Extraction/extraction-dtr-store";

const extractStore = useExtractDtrFetch();
const $q = useQuasar();

export const extraction = () => {
  const saveOrUpdateRemarks = async (data) => {
    const formData = {
      ...data,
    };

    try {
      const response = await extractStore.updateRemarks(formData);

      $q.notify({
        type: "positive",
        message: `${response.data.message}`,
      });
    } catch (error) {
      $q.notify({
        type: "negative",
        message: `${error.response.data.message}`,
      });
    }
  };

  return { saveOrUpdateRemarks };
};
