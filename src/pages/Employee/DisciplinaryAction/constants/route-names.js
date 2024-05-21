import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = (id) => {
    return router.push({
      name: "hr-route-employee-disciplinary-action-dashboard",
      params: { mrfid: id },
    });
  };

  const add_page = () => {
    return router.push({
      name: "hr-route-employee-disciplinary-action-add",
    });
  };

  const edit_page = (id) => {
    return router.push({
      name: "hr-route-employee-disciplinary-action-edit",
      params: { id: id },
    });
  };

  return { dashboard_page, add_page, edit_page };
};
