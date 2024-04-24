import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({ name: "hr-route-skip-level-dashboard" });
  };

  const add_page = () => {
    return router.push({ name: "hr-route-skip-level-add" });
  };

  const evaluators_page = (headid) => {
    return router.push({
      name: "hr-route-skip-level-evaluator-dashboard",
      params: { headid: headid },
    });
  };

  return { dashboard_page, add_page, evaluators_page };
};
