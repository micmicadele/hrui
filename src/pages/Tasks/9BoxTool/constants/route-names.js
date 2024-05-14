import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({ name: "hr-route-9-box-tool-dashboard" });
  };

  const add_page = () => {
    return router.push({ name: "hr-route-9-box-tool-add" });
  };

  const evaluators_page = (headid, evaluator) => {
    return router.push({
      name: "hr-route-9-box-tool-evaluatee-dashboard",
      params: { headid: headid, evaluator: evaluator },
    });
  };

  return { dashboard_page, add_page, evaluators_page };
};
