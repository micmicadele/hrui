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
      path: "/reports/leave-ledger/extract",
      name: "hr-route-leave-ledger-extract",
      meta: {
        requiresAuth: true,
        groupName: "Reports",
        title: "Leave Ledger",
      },
      component: () => import("pages/Reports/LeaveLedger/LedgerExtract.vue"),
    },
    //lvobotwfh
    {
      path: "/reports/lvobotwfh-monitoring",
      name: "hr-route-lvobotwfh-monitoring-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Reports",
        show: true,
        linkLabel: "HR Filing Requests",
        icon: "inventory_2",
        title: "HR Filing Requests",
        MenuCode: "500200",
      },
      component: () => import("pages/Reports/LVOBOTWFH/MonitoringPage.vue"),
    },
    {
      path: "/reports/lvobotwfh-monitoring/:empid/:type",
      name: "hr-route-lvobotwfh-monitoring-new",
      meta: {
        requiresAuth: true,
        groupName: "Reports",
        title: "HR Filing Entry",
      },
      component: () => import("pages/Reports/LVOBOTWFH/MonitoringAdd.vue"),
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
    //loans
    {
      path: "/reports/loan-ledger",
      name: "hr-route-loan-ledger-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Reports",
        show: true,
        linkLabel: "Loan Ledger",
        icon: "inventory_2",
        title: "Loan Ledger",
        MenuCode: "500400",
      },
      component: () => import("pages/Reports/LoanLedger/LedgerPage.vue"),
    },

    {
      path: "/reports/loan-ledger/:empid",
      name: "hr-route-loan-ledger-new",
      meta: {
        requiresAuth: true,
        groupName: "Reports",
        title: "Loan Ledger Entry",
      },
      component: () => import("pages/Reports/LoanLedger/LoanEntry.vue"),
    },

    {
      path: "/reports/loan-ledger/:empid/:loanid",
      name: "hr-route-loan-ledger-edit",
      meta: {
        requiresAuth: true,
        groupName: "Reports",
        title: "Loan Ledger Edit",
      },
      component: () => import("pages/Reports/LoanLedger/LoanEdit.vue"),
    },
    //advances
    {
      path: "/reports/advances-ledger",
      name: "hr-route-advances-ledger-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Reports",
        show: true,
        linkLabel: "Advances Ledger",
        icon: "inventory_2",
        title: "Advances Ledger",
        MenuCode: "500500",
      },
      component: () => import("pages/Reports/AdvancesLedger/LedgerPage.vue"),
    },

    // UNCOMMENT FOR CPMC
    // {
    //   path: "/reports/advances-ledger/entry/:empid",
    //   name: "hr-route-advances-ledger-entry",
    //   meta: {
    //     requiresAuth: true,
    //     groupName: "Reports",
    //     title: "Advances Entry",
    //   },
    //   component: () => import("pages/Reports/AdvancesLedger/LedgerEntry.vue"),
    // },
    //finalized logs
    {
      path: "/reports/finalized-dtr",
      name: "hr-route-finalized-dtr-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Reports",
        show: true,
        linkLabel: "Finalized DTR",
        icon: "inventory_2",
        title: "Finalized Daily Time Record",
        MenuCode: "500600",
      },
      component: () => import("pages/Reports/TimeLogs/FinalizedDTR.vue"),
    },

    //awards
    {
      path: "/reports/awards",
      name: "hr-route-awards-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Reports",
        show: true,
        linkLabel: "Awards",
        icon: "inventory_2",
        title: "Extraction of Awardees",
        MenuCode: "500700",
      },
      component: () => import("pages/Reports/Awards/ExtractorPage.vue"),
    },

    //weekly report
    {
      path: "/reports/weekly-accomplishment-reports",
      name: "hr-route-weekly-report-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Reports",
        show: true,
        linkLabel: "WAR",
        icon: "inventory_2",
        title: "Weekly Accomplishment Report",
        MenuCode: "500800",
      },
      component: () => import("pages/Reports/WAR/WarPage.vue"),
    },
    {
      path: "/reports//weekly-accomplishment-reports/:empid",
      name: "hr-route-weekly-report-form",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Accomplishment Form",
      },
      component: () => import("pages/Reports/WAR/components/WarForm.vue"),
    },
    //finalized managers logs
    {
      path: "/reports/managers-dtr",
      name: "hr-route-managers-dtr-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Reports",
        show: true,
        linkLabel: "Manager`s DTR",
        icon: "inventory_2",
        title: "Finalized Attendance of Managers",
        MenuCode: "500900",
      },
      component: () => import("pages/Reports/ManagersDTR/FinalizedDTR.vue"),
    },

    //payslip
    {
      path: "/reports/payslip",
      name: "hr-route-payslip-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Reports",
        show: true,
        linkLabel: "Payslips",
        icon: "inventory_2",
        title: "Generation of Payslips",
        MenuCode: "501000",
      },
      component: () => import("pages/Reports/Payslip/PayslipPage.vue"),
    },

    //ot
    {
      path: "/reports/ot-authorization",
      name: "hr-route-ot-authorization-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Reports",
        show: true,
        linkLabel: "Overtime Authorization",
        icon: "inventory_2",
        title: "Overtime Authorization",
        MenuCode: "501100",
      },
      component: () => import("pages/Reports/OTAuthorization/OTAuthPage.vue"),
    },

    //WAIR
    {
      path: "/reports/wair",
      name: "hr-route-wair-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Reports",
        show: true,
        linkLabel: "WAIR",
        icon: "inventory_2",
        title: "Work Accident/Illness Report",
        MenuCode: "501200",
      },
      component: () => import("pages/Reports/WAIR/WAIRPage.vue"),
    },
    {
      path: "/reports/wair-add",
      name: "hr-route-wair-add",
      meta: {
        requiresAuth: true,
        show: false,
        title: "Work Accident/Illness Report",
      },
      component: () => import("pages/Reports/WAIR/WAIRAdd.vue"),
    },
    {
      path: "/reports/wair/:id",
      name: "hr-route-wair-edit",
      meta: {
        requiresAuth: true,
        show: false,
        title: "Work Accident/Illness Report",
      },
      component: () => import("pages/Reports/WAIR/WAIREdit.vue"),
    },
    {
      path: "/reports/wair/:id/:empid",
      name: "hr-route-wair-feedback",
      meta: {
        requiresAuth: false,
        show: false,
        title: "WAIR Feedback Form",
      },
      component: () =>
        import("pages/Reports/WAIR/Feedback/FeedbackAssessment.vue"),
    },

    //Health Dec
    {
      path: "/reports/health-dec",
      name: "hr-route-health-dec-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Reports",
        show: true,
        linkLabel: "Health Declaration",
        icon: "inventory_2",
        title: "Health Declaration Monitoring",
        MenuCode: "501300",
      },
      component: () =>
        import("pages/Reports/HealthDeclaration/HealthDecPage.vue"),
    },

    //Payroll Adjustment
    {
      path: "/reports/payroll-adjustment",
      name: "hr-route-reports-payroll-adjustment-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Reports",
        show: true,
        linkLabel: "Payroll Adjustment",
        icon: "inventory_2",
        title: "Payroll Adjustment Report",
        MenuCode: "501400",
      },
      component: () =>
        import("pages/Reports/PayrollAdjustments/PayrollAdjustmentPage.vue"),
    },

    //Time Adjustment
    {
      path: "/reports/time-adjustment",
      name: "hr-route-reports-time-adjustment-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Reports",
        show: true,
        linkLabel: "Time Adjustment",
        icon: "inventory_2",
        title: "Time Adjustment Monitoring",
        MenuCode: "501500",
      },
      component: () =>
        import(
          "pages/Reports/TimeAdjustmentMonitoring/TimeAdjustmentMonitoringPage.vue"
        ),
    },
    {
      path: "/reports/time-adjustment/:empid",
      name: "hr-route-time-adjustment-new",
      meta: {
        requiresAuth: true,
        groupName: "Reports",
        title: "Time Adjustment Entry",
      },
      component: () =>
        import("pages/Reports/TimeAdjustmentMonitoring/AdjustmentEntry.vue"),
    },
  ],
};
