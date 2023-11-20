export const others = {
  others_routes: [
    {
      path: "/others/approval/:type",
      name: "hr-route-approval-dashboard",
      meta: {
        requiresAuth: true,
        show: false,
        title: "Pending for Approval",
      },
      component: () => import("pages/Others/Approval/PendingApprovals.vue"),
    },
  ],
};
