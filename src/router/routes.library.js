export const library = {
  library_routes: [
    //holiday
    {
      path: "/libraries/holiday",
      name: "hr-route-holiday-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Libraries",
        show: true,
        linkLabel: "Holidays",
        icon: "event_available",
        title: "Holiday Entry",
        MenuCode: "900100",
      },
      component: () => import("pages/Libraries/Holiday/HolidayPage.vue"),
    },
    {
      path: "/libraries/holiday-profiling",
      name: "hr-route-holiday-add",
      meta: {
        requiresAuth: true,
        show: false,
        linkLabel: "Holiday Entry",
        title: "Holiday Entry",
      },
      component: () => import("pages/Libraries/Holiday/HolidayAdd.vue"),
    },
    {
      path: "/libraries/holiday-edit/:id",
      name: "hr-route-holiday-edit",
      meta: {
        requiresAuth: true,
        show: false,
        linkLabel: "Holiday Edit",
        title: "Holiday Edit",
      },
      component: () => import("pages/Libraries/Holiday/HolidayEdit.vue"),
    },
    //position
    {
      path: "/libraries/position",
      name: "hr-route-position-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Libraries",
        show: true,
        linkLabel: "Position",
        icon: "event_available",
        title: "Position Profiling",
        MenuCode: "900200",
      },
      component: () => import("pages/Libraries/Positions/PositionPage.vue"),
    },
    {
      path: "/libraries/position-profiling",
      name: "hr-route-position-add",
      meta: {
        requiresAuth: true,
        show: false,
        linkLabel: "Position",
        title: "Position Profiling",
      },
      component: () => import("pages/Libraries/Positions/PositionAdd.vue"),
    },
    {
      path: "/libraries/position-profiling/:id",
      name: "hr-route-position-edit",
      meta: {
        requiresAuth: true,
        show: false,
        linkLabel: "Position",
        title: "Position Profiling",
      },
      component: () => import("pages/Libraries/Positions/PositionEdit.vue"),
    },
    //department

    {
      path: "/libraries/department",
      name: "hr-route-department-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Libraries",
        show: true,
        linkLabel: "Department",
        icon: "event_available",
        title: "Department Profiling",
        MenuCode: "900300",
      },
      component: () => import("pages/Libraries/Department/DepartmentPage.vue"),
    },
    {
      path: "/libraries/department-profiling",
      name: "hr-route-department-add",
      meta: {
        requiresAuth: true,
        show: false,
        linkLabel: "Department",
        title: "Department Profiling",
      },
      component: () => import("pages/Libraries/Department/DepartmentAdd.vue"),
    },
    {
      path: "/libraries/department-profiling/:id",
      name: "hr-route-department-edit",
      meta: {
        requiresAuth: true,
        show: false,
        linkLabel: "Department",
        title: "Department Profiling",
      },
      component: () => import("pages/Libraries/Department/DepartmentEdit.vue"),
    },
    //timesched
    {
      path: "/libraries/time-schedule",
      name: "hr-route-time-schedule-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Libraries",
        show: true,
        icon: "event_available",
        linkLabel: "Time Schedule",
        title: "Time Schedule Profiling",
        MenuCode: "900400",
      },
      component: () =>
        import("pages/Libraries/TimeSchedule/TimeSchedulePage.vue"),
    },
    {
      path: "/libraries/time-schedule-profiling",
      name: "hr-route-time-schedule-add",
      meta: {
        requiresAuth: true,
        show: false,
        linkLabel: "Time Schedule",
        title: "Time Schedule Profiling",
      },
      component: () =>
        import("pages/Libraries/TimeSchedule/TimeScheduleAdd.vue"),
    },
    {
      path: "/libraries/time-schedule-profiling/:id",
      name: "hr-route-time-schedule-edit",
      meta: {
        requiresAuth: true,
        show: false,
        linkLabel: "Time Schedule",
        title: "Time Schedule Profiling",
      },
      component: () =>
        import("pages/Libraries/TimeSchedule/TimeScheduleEdit.vue"),
    },

    //trainor
    {
      path: "/libraries/trainors",
      name: "hr-route-trainors-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Libraries",
        show: true,
        linkLabel: "Trainors",
        icon: "event_available",
        title: "Trainors Profiling",
        MenuCode: "900500",
      },
      component: () => import("pages/Libraries/Trainors/TrainorsPage.vue"),
    },
    {
      path: "/libraries/trainors-profiling",
      name: "hr-route-trainors-add",
      meta: {
        requiresAuth: true,
        show: false,
        linkLabel: "Trainors",
        title: "Trainors Profiling",
      },
      component: () => import("pages/Libraries/Trainors/TrainorsAdd.vue"),
    },
    {
      path: "/libraries/trainors-profiling/:id",
      name: "hr-route-trainors-edit",
      meta: {
        requiresAuth: true,
        show: false,
        linkLabel: "Trainors",
        title: "Trainors Profiling",
      },
      component: () => import("pages/Libraries/Trainors/TrainorsEdit.vue"),
    },

    //payco
    {
      path: "/libraries/paying-company",
      name: "hr-route-payco-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Libraries",
        show: true,
        icon: "event_available",
        linkLabel: "PayCo",
        title: "Paying Company Profiling",
        MenuCode: "900600",
      },
      component: () => import("pages/Libraries/PayingCompany/PayCoPage.vue"),
    },
    {
      path: "/libraries/paying-company-profiling",
      name: "hr-route-payco-add",
      meta: {
        requiresAuth: true,
        show: false,
        linkLabel: "PayCo",
        title: "Paying Company Profiling",
      },
      component: () => import("pages/Libraries/PayingCompany/PayCoAdd.vue"),
    },
    {
      path: "/libraries/paying-company-profiling/:id",
      name: "hr-route-payco-edit",
      meta: {
        requiresAuth: true,
        show: false,
        linkLabel: "PayCo",
        title: "Paying Company Profiling",
      },
      component: () => import("pages/Libraries/PayingCompany/PayCoEdit.vue"),
    },

    //division
    {
      path: "/libraries/division",
      name: "hr-route-division-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Libraries",
        show: true,
        icon: "event_available",
        linkLabel: "Division",
        title: "Division Profiling",
        MenuCode: "900700",
      },
      component: () => import("pages/Libraries/Division/DivisionPage.vue"),
    },
    {
      path: "/libraries/division-profiling",
      name: "hr-route-division-add",
      meta: {
        requiresAuth: true,
        show: false,
        linkLabel: "Division",
        title: "Division Profiling",
      },
      component: () => import("pages/Libraries/Division/DivisionAdd.vue"),
    },
    {
      path: "/libraries/division-profiling/:id",
      name: "hr-route-division-edit",
      meta: {
        requiresAuth: true,
        show: false,
        linkLabel: "Division",
        title: "Division Profiling",
      },
      component: () => import("pages/Libraries/Division/DivisionEdit.vue"),
    },

    //contractuals
    {
      path: "/libraries/contractuals",
      name: "hr-route-contractuals-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Libraries",
        show: true,
        icon: "event_available",
        linkLabel: "Non-Regular Personnel",
        title: "Non-Regular Personnel Profiling",
        MenuCode: "900800",
      },
      component: () =>
        import("pages/Libraries/Contractuals/ContractualsPage.vue"),
    },
    {
      path: "/libraries/contractuals-profiling-add",
      name: "hr-route-contractuals-add",
      meta: {
        requiresAuth: true,
        show: false,
        title: "New Non-Regular Personnel",
      },
      component: () =>
        import("pages/Libraries/Contractuals/ContractualsAdd.vue"),
    },

    {
      path: "/libraries/contractuals-profiling-edit/:id",
      name: "hr-route-contractuals-edit",
      meta: {
        requiresAuth: true,
        show: false,
        title: "Edit Non-Regular Personnel",
      },
      component: () =>
        import("pages/Libraries/Contractuals/ContractualsEdit.vue"),
    },
    //logs-encoder
    {
      path: "/libraries/logs-encoder",
      name: "hr-route-logs-encoder-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Libraries",
        show: true,
        icon: "event_available",
        linkLabel: "Employee Access Management",
        title: "Employee Access Management",
        MenuCode: "900900",
      },
      component: () =>
        import("pages/Libraries/LogsEncoder/LogsEncoderPage.vue"),
    },
    {
      path: "/libraries/logs-encoder-profiling",
      name: "hr-route-logs-encoder-add",
      meta: {
        requiresAuth: true,
        show: false,
        linkLabel: "Employee Access Management",
        title: "Employee Access Management",
      },
      component: () => import("pages/Libraries/LogsEncoder/LogsEncoderAdd.vue"),
    },
    {
      path: "/libraries/logs-encoder-profiling/:id",
      name: "hr-route-logs-encoder-edit",
      meta: {
        requiresAuth: true,
        show: false,
        linkLabel: "Employee Access Management",
        title: "Employee Access Management",
      },
      component: () =>
        import("pages/Libraries/LogsEncoder/LogsEncoderEdit.vue"),
    },
    //Questionnaire
    {
      path: "/libraries/questionnaire-profiling",
      name: "hr-route-questionnaire-profiling-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Libraries",
        show: true,
        icon: "event_available",
        linkLabel: "Questionnaire Profiling",
        title: "Questionnaire Profiling",
        MenuCode: "901000",
      },
      component: () =>
        import("pages/Libraries/Questionnaire/QuestionnairePage.vue"),
    },
    {
      path: "/libraries/questionnaire-profiling-profiling",
      name: "hr-route-questionnaire-profiling-add",
      meta: {
        requiresAuth: true,
        show: false,
        title: "Questionnaire Profiling",
      },
      component: () =>
        import("pages/Libraries/Questionnaire/QuestionnaireAdd.vue"),
    },
    {
      path: "/libraries/questionnaire-profiling-profiling/:id",
      name: "hr-route-questionnaire-profiling-edit",
      meta: {
        requiresAuth: true,
        show: false,
      },
      component: () =>
        import("pages/Libraries/Questionnaire/QuestionnaireEdit.vue"),
    },
    //sss
    {
      path: "/libraries/sss",
      name: "hr-route-sss-library-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Libraries",
        show: true,
        linkLabel: "SSS",
        icon: "event_available",
        title: "SSS Library",
        MenuCode: "901100",
      },
      component: () => import("pages/Libraries/Premiums/SSS/SSSPage.vue"),
    },
    {
      path: "/libraries/sss-profiling/:id",
      name: "hr-route-sss-library-edit",
      meta: {
        requiresAuth: true,
        show: false,
        linkLabel: "SSS",
        title: "SSS Library",
      },
      component: () => import("pages/Libraries/Premiums/SSS/SSSEdit.vue"),
    },
    //job class
    {
      path: "/libraries/job-class",
      name: "hr-route-job-class-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Libraries",
        show: true,
        linkLabel: "Job Classifications",
        icon: "event_available",
        title: "Job Classifications Profiling",
        MenuCode: "901200",
      },
      component: () => import("pages/Libraries/JobClass/JobClassPage.vue"),
    },
    {
      path: "/libraries/job-class-profiling",
      name: "hr-route-job-class-add",
      meta: {
        requiresAuth: true,
        show: false,
        linkLabel: "Job Classificiations",
        title: "Job Classificiations Profiling",
      },
      component: () => import("pages/Libraries/JobClass/JobClassAdd.vue"),
    },
    {
      path: "/libraries/job-class-profiling/:id",
      name: "hr-route-job-class-edit",
      meta: {
        requiresAuth: true,
        show: false,
        linkLabel: "Job Classification",
        title: "Job Classification Profiling",
      },
      component: () => import("pages/Libraries/JobClass/JobClassEdit.vue"),
    }, //payco
    {
      path: "/libraries/accident-type",
      name: "hr-route-accident-type-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Libraries",
        show: true,
        icon: "event_available",
        linkLabel: "Accident Types",
        title: "Accident Types",
        MenuCode: "901300",
      },
      component: () => import("pages/Libraries/ILO/ILOPage.vue"),
    },
    {
      path: "/libraries/accident-type-profiling",
      name: "hr-route-accident-type-add",
      meta: {
        requiresAuth: true,
        show: false,

        title: "Accident Type Profiling",
      },
      component: () => import("pages/Libraries/ILO/ILOAdd.vue"),
    },
    {
      path: "/libraries/accident-type-profiling/:id",
      name: "hr-route-accident-type-edit",
      meta: {
        requiresAuth: true,
        show: false,

        title: "Accident Type Profiling",
      },
      component: () => import("pages/Libraries/ILO/ILOEdit.vue"),
    },

    //retroactive dates
    {
      path: "/libraries/backdated-filing-request",
      name: "hr-route-backdated-filing-request-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Libraries",
        show: true,
        linkLabel: "Backdated Filing Request",
        icon: "event_available",
        title: "Backdated Filing Request",
        MenuCode: "901400",
      },
      component: () =>
        import("pages/Libraries/RetroactiveDates/RetroactiveDatePage.vue"),
    },
    {
      path: "/libraries/backdated-filing-request-profiling",
      name: "hr-route-backdated-filing-request-add",
      meta: {
        requiresAuth: true,
        show: false,
        title: "Backdated Filing Request",
      },
      component: () =>
        import("pages/Libraries/RetroactiveDates/RetroactiveDateAdd.vue"),
    },
    {
      path: "/libraries/backdated-filing-request-edit/:id",
      name: "hr-route-backdated-filing-request-edit",
      meta: {
        requiresAuth: true,
        show: false,
        title: "Edit Backdated Filing Request",
      },
      component: () =>
        import("pages/Libraries/RetroactiveDates/RetroactiveDateEdit.vue"),
    },
    //cfd enrollment verifier
    {
      path: "/libraries/calamity-fund-enrollment-verifier",
      name: "hr-route-calamity-fund-enrollment-verifier",
      meta: {
        requiresAuth: true,
        groupName: "Libraries",
        show: true,
        linkLabel: "CFD Verifier",
        icon: "event_available",
        title: "Calamity Fund Enrollment Verifier",
        MenuCode: "901500",
      },
      component: () =>
        import(
          "pages/Libraries/VerifierAssignments/EnrollmentVerifierPage.vue"
        ),
    },
  ],
};
