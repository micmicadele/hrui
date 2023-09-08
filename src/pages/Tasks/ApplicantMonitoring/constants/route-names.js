import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = (id) => {
    return router.push({
      name: "hr-route-applicant-monitoring-dashboard",
      params: { mrfid: id },
    });
  };

  const add_page = (mrfid) => {
    return router.push({
      name: "hr-route-applicant-monitoring-add",
      params: { mrfid: mrfid },
    });
  };

  const edit_page = (mrfid, id) => {
    return router.push({
      name: "hr-route-applicant-monitoring-edit",
      params: { mrfid: mrfid, id: id },
    });
  };

  return { dashboard_page, add_page, edit_page };
};
