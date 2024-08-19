import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const assessment_page = (headid, empid) => {
    return router.push({
      name: "hr-route-9-box-tool-assessment",
      params: { headid: headid, empid: empid },
    });
  };

  const evaluators_page = (headid, evaluator) => {
    return router.push({
      name: "hr-route-9-box-tool-evaluatee-dashboard",
      params: { headid: headid, evaluator: evaluator },
    });
  };

  return { assessment_page, evaluators_page };
};
