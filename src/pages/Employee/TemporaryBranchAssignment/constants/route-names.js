import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({ name: "hr-route-temporary-branch-dashboard" });
  };

  const add_page = () => {
    return router.push({ name: "hr-route-temporary-branch-add" });
  };

  const edit_page = (id) => {
    return router.push({
      name: "hr-route-temporary-branch-edit",
      params: { id: id },
    });
  };

  return { dashboard_page, add_page, edit_page };
};
