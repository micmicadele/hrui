import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({ name: "hr-route-training-and-evaluation-dashboard" });
  };

  const add_page = () => {
    return router.push({ name: "hr-route-training-and-evaluation-add" });
  };

  const edit_page = (eventid) => {
    return router.push({
      name: "hr-route-training-and-evaluation-edit",
      params: { eventid: eventid },
    });
  };

  const evaluators_page = (eventid) => {
    return router.push({
      name: "hr-route-training-and-evaluation-evaluator-dashboard",
      params: { eventid: eventid },
    });
  };

  return { dashboard_page, add_page, evaluators_page, edit_page };
};
