import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({
      name: "hr-route-employee-pro-rate-dashboard",
    });
  };

  const add_page = () => {
    return router.push({
      name: "hr-route-employee-pro-rate-add",
    });
  };

  const edit_page = (id) => {
    return router.push({
      name: "hr-route-employee-pro-rate-edit",
      params: { id: id },
    });
  };
  return { dashboard_page, add_page, edit_page };
};
