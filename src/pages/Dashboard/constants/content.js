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

const defaultAnnouncements = [];

const defaultOnlinePeople = [];

export const hrDashboardContent = {
  greeting: {
    greeting: "Hello",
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
  ],
  announcements: defaultAnnouncements,
  onlinePeople: defaultOnlinePeople,
};
