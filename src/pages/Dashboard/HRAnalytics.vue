<script setup>
import { onMounted, reactive } from "vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import DashboardOverview from "./components/DashboardOverview.vue";
import { useAnalyticsStore } from "src/stores/Dashboard/hr-analytics-store";
import { SessionStorage } from "quasar";
import { dashboardRouteNames } from "./constants/route-names";
import moment from "moment";

const dashboardStore = useAnalyticsStore();
const currentUser = SessionStorage.getItem("auth-store");

// name of this employee from the last visit (per employee, per tab), so the
// greeting is already filled in while the dashboard data is still loading
const greetingCacheKey = `greeting-name-${currentUser}`;

const hrDashboardContent = reactive({
  greeting: {
    greeting: "Hello",
    userName: SessionStorage.getItem(greetingCacheKey) || "",
    loading: true,
    subtitle: "Hope you're having a fantastic day!",
  },
  attendance: {
    timeLabel: "Today",
    timeValue1: "",
    timeValue2: "",
    timeValue3: "",
    timeValue4: "",
    status: "",
    shift: "",
    restDays: "",
  },
  leaveBalances: [
    {
      label: "Vacation Leave",
      value: "0 days",
      progress: 0.0,
    },
    {
      label: "Sick Leave",
      value: "0 days",
      progress: 0.0,
    },
  ],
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
  announcements: [],
  onlinePeople: [],
});

const utils = reactive({
  loading: false,
});

// Some employees have no nickname saved, so fall back to their first name
const toTitleCase = (text) =>
  String(text || "")
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());

const getGreetingName = (info) =>
  String(info?.NickN || "").trim() ||
  toTitleCase(info?.Fname) ||
  toTitleCase(info?.Lname);

const formatLogTime = (value) => (value ? moment(value).format("h:mm A") : "");

const getDetails = async () => {
  utils.loading = true;
  try {
    const response = await dashboardStore.getEEInformation(currentUser);

    const { data } = response;

    if (data) {
      const { my_info, whos_in } = data;

      hrDashboardContent.greeting.userName = getGreetingName(my_info);
      SessionStorage.set(
        greetingCacheKey,
        hrDashboardContent.greeting.userName
      );
      hrDashboardContent.onlinePeople = whos_in;
      hrDashboardContent.leaveBalances = [
        {
          label: "Vacation Leave",
          value: 0 + " days",
          progress: 0,
        },
        {
          label: "Sick Leave",
          value: 0 + " days",
          progress: 0,
        },
      ];

      hrDashboardContent.attendance.timeValue1 = formatLogTime(
        my_info?.dtr?.in1
      );
      hrDashboardContent.attendance.timeValue2 = formatLogTime(
        my_info?.dtr?.out1
      );
      hrDashboardContent.attendance.timeValue3 = formatLogTime(
        my_info?.dtr?.in2
      );
      hrDashboardContent.attendance.timeValue4 = formatLogTime(
        my_info?.dtr?.out2
      );
      hrDashboardContent.attendance.shift =
        my_info?.dtr?.shift || my_info?.dtr?.schedule || my_info?.shift || "";
      hrDashboardContent.attendance.restDays =
        my_info?.dtr?.rest_days || my_info?.rest_days || "";

      hrDashboardContent.attendance.status = my_info?.is_in
        ? "Present"
        : "Away";
    }
  } catch (e) {
    console.error(e);
  } finally {
    hrDashboardContent.greeting.loading = false;
    utils.loading = false;
  }
  return;
};

onMounted(async () => {
  await getDetails();
});
</script>

<template>
  <DashboardOverview :content="hrDashboardContent" />

  <LoadingComponent :isSubmitting="utils.loading" />
</template>
