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
        linkLabel: "Attendance",
        icon: "folder_special",
        title: "Extraction of Attendance",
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
        title: "Extraction of Attendance",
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
        linkLabel: "Manager's Attendance",
        icon: "folder_special",
        title: "Manager's Attendance",
        MenuCode: "800200",
      },
      component: () =>
        import("pages/Utility/ManagersAttendance/AttendancePage.vue"),
    },

    //yearly attendance
    {
      path: "/utilities/attendance-yearly-summary",
      name: "hr-route-attendance-yearly-summary-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Timekeeping",
        show: true,
        linkLabel: "Yearly Attendance",
        icon: "folder_special",
        title: "Extraction of Yearly Attendance",
        MenuCode: "800300",
      },
      component: () =>
        import("pages/Utility/ThirtheenthMonthAttendance/AttendancePage.vue"),
    },
    {
      path: "/utilities/attendance-yearly-extraction",
      name: "hr-route-attendance-yearly-extraction",
      meta: {
        requiresAuth: true,
        show: false,
        title: "Extraction of Yearly Attendance",
      },
      component: () =>
        import(
          "pages/Utility/ThirtheenthMonthAttendance/AttendanceExtract.vue"
        ),
    },
    {
      path: "/utilities/attendance-yearly-extraction/:empid",
      name: "hr-route-attendance-yearly-breakdown",
      meta: {
        requiresAuth: true,
        show: false,
        title: "Extraction of Yearly Attendance",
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
      path: "/utilities/managers-logs-encoding",
      name: "tk-route-managers-logs-encoding-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Timekeeping",
        show: true,
        linkLabel: "Managers Logs Encoding",
        icon: "folder_special",
        title: "Managers Logs Encoding",
        MenuCode: "800500",
      },
      component: () =>
        import("pages/Utility/ManagersLogsEncoding/AttendancePage.vue"),
    },
  ],
};
