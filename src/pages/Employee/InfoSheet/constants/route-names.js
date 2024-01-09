import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({ name: "hr-route-employee-info-dashboard" });
  };

  const add_page = () => {
    return router.push({ name: "hr-route-employee-info-add" });
  };

  const edit_page = (empid) => {
    return router.push({
      name: "hr-route-employee-info-edit",
      params: { empid: empid },
    });
  };

  return { dashboard_page, add_page, edit_page };
};
