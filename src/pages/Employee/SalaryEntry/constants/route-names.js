import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({
      name: "hr-route-employee-salary-entry-dashboard",
    });
  };

  const edit_page = (id) => {
    return router.push({
      name: "hr-route-employee-salary-entry-edit",
      params: { id: id },
    });
  };
  return { dashboard_page, edit_page };
};
