import { dashboardRouteNames } from "./route-names";

const defaultLeaveBalances = [
  {
    label: "Vacation Leave",
    value: "8 days",
    progress: 0.7,
  },
  {
    label: "Sick Leave",
    value: "5 days",
    progress: 0.4,
  },
];

const defaultAnnouncements = [
  {
    icon: "event",
    title: "Basic Sales Training",
    caption: "Friday 3PM - Mezzanine",
    time: "2h ago",
  },
  {
    icon: "celebration",
    title: "Mobile Legends Tournament: Awarding of winners",
    caption: "Friday 5PM - MIS Department",
    time: "Yesterday",
  },
];

const defaultOnlinePeople = [
  {
    name: 'Marvin "Marvs" Andres',
    status: "Online",
    statusClass: "text-positive",
    avatar: "https://cdn.quasar.dev/img/avatar1.jpg",
  },
  {
    name: 'John Paul "JP" Salvador',
    status: "Away",
    statusClass: "text-grey",
    avatar: "https://cdn.quasar.dev/img/avatar1.jpg",
  },
];

export const hrDashboardContent = {
  greeting: {
    greeting: "Good morning",
    userName: "Denmark",
    subtitle: "Hope you're having a fantastic day!",
  },
  attendance: {
    timeLabel: "Today",
    timeValue: "08:02 AM",
    timeCaption: "Time In",
    status: "Present",
    shift: "8:00 - 18:00",
    restDays: "Saturday, Sunday",
  },
  leaveBalances: defaultLeaveBalances,
  quickActions: [
    {
      icon: "inventory_2",
      label: "HR Filing Requests",
      routeName: dashboardRouteNames.hrFilingRequests,
    },
    {
      icon: "document_scanner",
      label: "Certificates",
      routeName: dashboardRouteNames.certificates,
    },
    {
      icon: "groups",
      label: "Request COE",
      routeName: dashboardRouteNames.coeAdd,
    },
    {
      icon: "person_off",
      label: "Non Reporting",
      routeName: dashboardRouteNames.nonReporting,
    },
  ],
  announcements: defaultAnnouncements,
  onlinePeople: defaultOnlinePeople,
};

export const employeeDashboardContent = {
  greeting: {
    greeting: "Good morning",
    userName: "Teammate",
    subtitle: "Here’s a quick snapshot of your day.",
  },
  attendance: {
    timeLabel: "Today",
    timeValue: "08:15 AM",
    timeCaption: "Time In",
    status: "Present",
    shift: "8:00 - 17:00",
    restDays: "Saturday, Sunday",
  },
  leaveBalances: defaultLeaveBalances,
  quickActions: [
    {
      icon: "event_available",
      label: "File Leave",
      routeName: dashboardRouteNames.scheduledLeaveAdd,
    },
    {
      icon: "groups",
      label: "Request COE",
      routeName: dashboardRouteNames.coeAdd,
    },
    {
      icon: "wallet",
      label: "Payslip",
      routeName: dashboardRouteNames.payslip,
    },
    {
      icon: "schedule",
      label: "Time Logs",
      routeName: dashboardRouteNames.employeeTimeLogs,
    },
  ],
  announcements: defaultAnnouncements,
  onlinePeople: defaultOnlinePeople,
};
