import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({ name: "hr-route-manpower-request-dashboard" });
  };

  const add_page = () => {
    return router.push({ name: "hr-route-manpower-request-add" });
  };

  const edit_page = (id) => {
    return router.push({
      name: "hr-route-manpower-request-edit",
      params: { id: id },
    });
  };

  const see_applicants = (mrfid) => {
    return router.push({
      name: "hr-route-applicant-monitoring-dashboard",
      params: { mrfid: mrfid },
    });
  };

  return { dashboard_page, add_page, edit_page, see_applicants };
};
