import { employees } from "src/router/routes.employee";
import { useEvalDataFetch } from "src/stores/Utility/Evaluator/DataFetching/evaluation-data-fetch-store";
import { reactive, onMounted } from "vue";

const utilityStore = useEvalDataFetch();

export const extraction = () => {
  const extractEmployee = async () => {};

  return { extractEmployee };
};
