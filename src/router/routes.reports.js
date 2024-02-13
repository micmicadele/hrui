export const reports = {
  reports_dashboard: [
    {
      path: "/reports/leave-ledger",
      name: "hr-route-leave-ledger-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Reports",
        show: true,
        linkLabel: "Leave Ledger",
        icon: "inventory_2",
        title: "Leave Ledger",
        MenuCode: "500100",
      },
      component: () => import("pages/Reports/LeaveLedger/LedgerPage.vue"),
    },
    {
      path: "/reports/certificates",
      name: "hr-route-certificates-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Reports",
        show: true,
        linkLabel: "Certificates",
        icon: "inventory_2",
        title: "Certificates",
        MenuCode: "500200",
      },
      component: () => import("pages/IndexPage.vue"),
    },
    //ee extractor
    {
      path: "/reports/information-extractor",
      name: "hr-route-information-extractor-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Reports",
        show: true,
        linkLabel: "Information Extractor",
        icon: "inventory_2",
        title: "Employee Information Extractor",
        MenuCode: "500300",
      },
      component: () => import("pages/Reports/InfoExtractor/ExtractorPage.vue"),
    },
    {
      path: "/reports/information-extractor",
      name: "hr-route-information-extractor-info",
      meta: {
        requiresAuth: true,
        groupName: "Reports",
        title: "Employee Information Extractor",
      },
      component: () => import("pages/Reports/InfoExtractor/ExtractorInfo.vue"),
    },
  ],
};
