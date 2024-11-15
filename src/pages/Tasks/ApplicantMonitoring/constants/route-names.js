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

  const edit_page = (mrfid, id, empid) => {
    return router.push({
      name: "hr-route-applicant-monitoring-edit",
      params: { id: id, mrfid: mrfid, empid: empid },
    });
  };

  const mrf_page = () => {
    return router.push({ name: "hr-route-manpower-request-dashboard" });
  };

  return { dashboard_page, add_page, edit_page, mrf_page };
};
