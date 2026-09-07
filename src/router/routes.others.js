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
    {
      path: "/others/calamity-enrollment-approval/:type/:empid",
      name: "hr-route-calamity-enrollment-approval-dashboard",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Pending Calamity Fund Enrollment for Approval",
      },
      component: () => import("pages/Others/Approval/PendingApprovals.vue"),
    },
    {
      path: "/others/scheduled-leave-approval/:type/:empid",
      name: "hr-route-scheduled-leave-approval-dashboard",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Filed Scheduled Leave for Approval",
      },
      component: () =>
        import("pages/Employee/ScheduledLeave/Approval/PendingApprovals.vue"),
    },
    // TK
    {
      path: "/others/crd-edit-approval/:empid",
      name: "hr-route-crd-edit-approval-dashboard",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Edited Change Rest Days for Approval",
      },
      component: () =>
        import(
          "pages/Utility/AttendanceEvaluator/Approval/PendingApprovals.vue"
        ),
    },
    //
    {
      path: "/others/suspension-entry-approval/:type/:empid",
      name: "hr-route-suspension-entry-approval-dashboard",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Filed Suspension for Approval",
      },
      component: () =>
        import("pages/Others/SuspensionEntryApproval/PendingApprovals.vue"),
    },
    {
      path: "/others/staff-schedule-approval/:type/:empid",
      name: "hr-route-staff-schedule-approval-dashboard",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Staff Schedules for Approval",
      },
      component: () =>
        import("pages/Tasks/StaffScheduling/Approval/PendingApprovals.vue"),
    },
    {
      path: "/others/refinalization-request-approval/:type/:empid",
      name: "hr-route-refinalization-request-approval-dashboard",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Refinalization Requests for Approval",
      },
      component: () =>
        import(
          "pages/Utility/ExtractionOfAttendance/Approval/PendingApprovals.vue"
        ),
    },
    {
      path: "/others/request-for-email/:type/:empid",
      name: "hr-route-request-email-dashboard",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Requests for Corporate Email",
      },
      component: () =>
        import("pages/Employee/InfoSheet/RequestsForEmail/PendingRequests.vue"),
    },
    {
      path: "/others/request-for-tech-assessment/:type/:empid",
      name: "hr-route-request-assessment-dashboard",
      meta: {
        requiresAuth: false,
        show: false,
        title: "MRF: Requests for technical assessment",
      },
      component: () =>
        import("pages/Tasks/MRF/TechAssessment/PendingRequests.vue"),
    },

    {
      path: "/others/new-suspensions/:type/:empid",
      name: "hr-route-new-suspensions-dashboard",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Filed Suspension for Approval",
      },
      component: () =>
        import("pages/Others/SuspensionEntryApproval/ForApprovals.vue"),
    },
    {
      path: "/others/leave-edit-requests-approval/:type/:empid",
      name: "hr-route-leave-edit-requests-approval-dashboard",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Leave Credit Modification for Approval",
      },
      component: () =>
        import("pages/Others/LeaveEditApproval/PendingApprovals.vue"),
    },
    {
      path: "/others/evaluation-delete-request-approval/:type/:empid",
      name: "hr-route-evaluation-delete-request-approval-dashboard",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Evaluation Delete Requests for Approval",
      },
      component: () =>
        import(
          "pages/Others/EvaluationDeleteRequestApproval/PendingApprovals.vue"
        ),
    },
    {
      path: "/others/non-reporting-employee-approval/:type/:empid",
      name: "hr-route-non-reporting-employee-approval-dashboard",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Non Reporting Employees for Approval",
      },
      component: () =>
        import("pages/Others/NonReportingApproval/PendingApprovals.vue"),
    },

    //for filing
    {
      path: "/others/hr-filing-requests/:empid",
      name: "hr-route-hr-filing-requests-dashboard",
      meta: {
        requiresAuth: false,
        show: false,
        title: "HR Filing Requests",
      },
      component: () => import("pages/Others/LVOBOTWFH/MonitoringPage.vue"),
    },

    {
      path: "/others/backdated-filing-approval/:type/:empid",
      name: "hr-route-backdated-filing-approval-dashboard",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Backdated Filing Approval",
      },
      component: () =>
        import("pages/Others/RetroactiveDatesApproval/PendingApprovals.vue"),
    },

    {
      path: "/others/posted-exit-interviews",
      name: "hr-route-posted-exit-interview-dashboard",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Posted Exit Interviews",
      },
      component: () =>
        import("pages/Others/PostedExitInterview/PostedInterviews.vue"),
    },

    //notif for removal of suspension
    {
      path: "/others/request-for-removal-of-filed-suspension-approval/:type/:empid",
      name: "hr-route-request-for-removal-of-filed-suspension-approval-dashboard",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Suspension Removal Request for Approval",
      },
      component: () =>
        import("pages/Others/RemovalOfSuspensionApproval/PendingApprovals.vue"),
    },

    //notif for unrendered suspensions
    {
      path: "/others/unrendered-suspensions/:type/:empid",
      name: "hr-route-unrendered-suspensions-dashboard",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Unrendered Suspensions",
      },
      component: () =>
        import("pages/Others/UnrenderedSuspensions/UnrenderedSuspensions.vue"),
    },

    //notif for parental leave sharing
    {
      path: "/others/parental-leave-sharing-requests/:type/:empid",
      name: "hr-route-parental-leave-sharing-requests-dashboard",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Parental Leave Sharing Requests",
      },
      component: () =>
        import(
          "pages/Others/ParentalLeaveSharingApproval/PendingApprovals.vue"
        ),
    },

    //coe
    {
      path: "/others/coe-approval/:type/:empid",
      name: "hr-route-coe-approval-dashboard",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Request for COE Approval",
      },
      component: () => import("pages/Others/COEApproval/PendingApprovals.vue"),
    },
  ],
};
