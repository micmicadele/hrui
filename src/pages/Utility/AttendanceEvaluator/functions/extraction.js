import { useQuasar } from "quasar";
import { useExtractDtrFetch } from "src/stores/Utility/Evaluator/Extraction/extraction-dtr-store";

const extractStore = useExtractDtrFetch();
const $q = useQuasar();

export const extraction = () => {
  return { saveOrUpdateRemarks };
};
