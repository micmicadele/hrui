import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({ name: "hr-route-acknowledgement-letter-dashboard" });
  };

  const add_page = () => {
    return router.push({ name: "hr-route-acknowledgement-letter-add" });
  };

  const edit_page = (id) => {
    return router.push({
      name: "hr-route-acknowledgement-letter-edit",
      params: { id: id },
    });
  };

  return { dashboard_page, add_page, edit_page };
};
