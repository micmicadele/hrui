import { useQuasar } from "quasar";
import { useAttendanceEvaluatorExtractionStore } from "src/stores/Utility/Evaluator/Extraction/extraction-dtr-store";

const extractStore = useAttendanceEvaluatorExtractionStore();
const $q = useQuasar();

export const extraction = () => {
  return { saveOrUpdateRemarks };
};
