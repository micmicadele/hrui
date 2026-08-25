export const utility = {
  utility_routes: [
    //attendance summary
    {
      path: "/utilities/attendance-summary",
      name: "hr-route-attendance-summary-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Timekeeping",
        show: true,
        linkLabel: "Monthly Attendance Summary",
        icon: "folder_special",
        title: "Monthly Attendance Summary",
        MenuCode: "800100",
      },
      component: () =>
        import("pages/Utility/ExtractionOfAttendance/AttendancePage.vue"),
    },
    {
      path: "/utilities/attendance-extraction",
      name: "hr-route-attendance-extraction",
      meta: {
        requiresAuth: true,
        show: false,
        title: "Monthly Attendance Summary",
      },
      component: () =>
        import("pages/Utility/ExtractionOfAttendance/AttendanceExtract.vue"),
    },

    //managers attendance
    {
      path: "/utilities/manager-attendance-summary",
      name: "hr-route-manager-attendance-summary-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Timekeeping",
        show: true,
        linkLabel: "Manager Attendance Evaluation",
        icon: "folder_special",
        title: "Manager Attendance Evaluation",
        MenuCode: "800200",
      },
      component: () =>
        import("pages/Utility/ManagersAttendance/AttendancePage.vue"),
    },

    //yearly attendance
    {
      path: "/utilities/annual-work-summary-summary",
      name: "hr-route-annual-work-summary-summary-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Timekeeping",
        show: true,
        linkLabel: "Annual Work Summary",
        icon: "folder_special",
        title: "Extraction of Annual Work Summary",
        MenuCode: "800300",
      },
      component: () =>
        import("pages/Utility/ThirtheenthMonthAttendance/AttendancePage.vue"),
    },
    {
      path: "/utilities/annual-work-summary-extraction",
      name: "hr-route-annual-work-summary-extraction",
      meta: {
        requiresAuth: true,
        show: false,
        title: "Extraction of Annual Work Summary",
      },
      component: () =>
        import(
          "pages/Utility/ThirtheenthMonthAttendance/AttendanceExtract.vue"
        ),
    },
    {
      path: "/utilities/annual-work-summary-extraction/:empid",
      name: "hr-route-annual-work-summary-breakdown",
      meta: {
        requiresAuth: true,
        show: false,
        title: "Extraction of Annual Work Summary",
      },
      component: () =>
        import("pages/Utility/ThirtheenthMonthAttendance/AttendanceEdit.vue"),
    },

    //////Jipi Attendance Evaluator
    {
      path: "/utilities/attendance-evaluator",
      name: "tk-route-attendance-evaluator-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Timekeeping",
        show: true,
        linkLabel: "Attendance Evaluator",
        icon: "folder_special",
        title: "Attendance Evaluator",
        MenuCode: "800400",
      },
      component: () =>
        import("pages/Utility/AttendanceEvaluator/AttendanceEvalPage.vue"),
    },
    //////Jipi Attendance Evaluator
    {
      path: "/utilities/time-logs-management",
      name: "tk-route-time-logs-management-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Timekeeping",
        show: true,
        linkLabel: "Time Log Management",
        icon: "folder_special",
        title: "Time Log Management",
        MenuCode: "800500",
      },
      component: () =>
        import("pages/Utility/ManagersLogsEncoding/AttendancePage.vue"),
    },
  ],
};
