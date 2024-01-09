export const others = {
  others_routes: [
    {
      path: "/others/approval/:type/:empid",
      name: "hr-route-approval-dashboard",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Pending Calamity Fund Dismemberment for Approval",
      },
      component: () => import("pages/Others/Approval/PendingApprovals.vue"),
    },
  ],
};
