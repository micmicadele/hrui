import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({ name: "hr-route-organizational-chart-dashboard" });
  };

  const add_page = () => {
    return router.push({ name: "hr-route-organizational-chart-add" });
  };

  const edit_page = (id) => {
    return router.push({
      name: "hr-route-organizational-chart-edit",
      params: { id: id },
    });
  };

  const view_page = (id) => {
    return router.push({
      name: "hr-route-organizational-chart-view",
      params: { id: id },
    });
  };

  return { dashboard_page, add_page, edit_page, view_page };
};
