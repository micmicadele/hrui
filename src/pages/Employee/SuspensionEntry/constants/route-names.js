import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({ name: "hr-route-suspension-dashboard" });
  };

  const add_page = () => {
    return router.push({ name: "hr-route-suspension-add" });
  };
  const unrendered_page = () => {
    return router.push({ name: "hr-route-suspension-unrendered-dashboard" });
  };
  const edit_page = (id) => {
    return router.push({
      name: "hr-route-suspension-edit",
      params: { id: id },
    });
  };

  return { dashboard_page, add_page, edit_page, unrendered_page };
};
