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

const hrDashboardContent = reactive({
  greeting: {
    greeting: "Hello",
    userName: "",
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
      value: 0,
      used: 0,
      progress: 0.0,
    },
    {
      label: "Sick Leave",
      value: 0,
      used: 0,
      progress: 0.0,
    },
    {
      label: "Availed Emergency Leave (Deducted from VL)",
      value: 0,
      used: 0,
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

const formatLogTime = (value) => (value ? moment(value).format("h:mm A") : "");

const getDetails = async () => {
  utils.loading = true;
  try {
    const response = await dashboardStore.getEEInformation(currentUser);

    const { data } = response;

    if (data) {
      const { my_info, whos_in } = data;

      hrDashboardContent.greeting.userName = my_info?.NickN;
      hrDashboardContent.onlinePeople = whos_in;
      hrDashboardContent.leaveBalances = [
        {
          type: "vl",
          label: "Vacation Leave",
          value: my_info?.vl ? my_info?.vl : 0,
          used: my_info?.vlused ? my_info?.vlused : 0,
          progress: my_info?.vlrate ? my_info?.vlrate : 0,
        },
        {
          type: "sl",
          label: "Sick Leave",
          used: my_info?.slused ? my_info?.slused : 0,
          value: my_info?.sl ? my_info?.sl : 0,
          progress: my_info?.slrate ? my_info?.slrate : 0,
        },
        {
          type: "el",
          label: "Availed Emergency Leave (Deducted from VL)",
          value: my_info?.el ? my_info?.el : 0,
          used: my_info?.elused ? my_info?.elused : 0,
          progress: my_info?.elrate ? my_info?.elrate : 0,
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
