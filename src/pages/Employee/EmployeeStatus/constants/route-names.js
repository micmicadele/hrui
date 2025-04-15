import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({ name: "hr-route-employee-status-dashboard" });
  };

  const add_page = () => {
    return router.push({ name: "hr-route-employee-status-add" });
  };

  const edit_page = (uid) => {
    return router.push({
      name: "hr-route-employee-status-edit",
      params: { uid: uid },
    });
  };
  return { dashboard_page, add_page, edit_page };
};
