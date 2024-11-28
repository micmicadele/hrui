import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({ name: "hr-route-questionnaire-profiling-dashboard" });
  };

  const add_page = () => {
    return router.push({ name: "hr-route-questionnaire-profiling-add" });
  };

  const edit_page = (id) => {
    return router.push({
      name: "hr-route-questionnaire-profiling-edit",
      params: { id: id },
    });
  };

  return { dashboard_page, add_page, edit_page };
};
