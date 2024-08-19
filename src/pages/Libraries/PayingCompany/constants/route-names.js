import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({ name: "hr-route-payco-dashboard" });
  };

  const add_page = () => {
    return router.push({ name: "hr-route-payco-add" });
  };

  const edit_page = (id) => {
    return router.push({
      name: "hr-route-payco-edit",
      params: { id: id },
    });
  };

  return { dashboard_page, add_page, edit_page };
};
