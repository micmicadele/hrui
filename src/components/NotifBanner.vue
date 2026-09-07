<script setup>
import { useNotificationStore } from "src/stores/Utilities/notification-store";
import { onMounted, onUnmounted, ref } from "vue";
import { useRouter } from "vue-router";
import { type } from "src/hooks/notif-types";
import { SessionStorage, useQuasar } from "quasar";
import HelpButton from "src/components/HelpButton.vue";

const $q = useQuasar();
const rows = ref([]);
const router = useRouter();
const notifStore = useNotificationStore();
const counter = ref(0);
const emp_id = ref("");
const is_hr = SessionStorage.getItem("is_hr");

const getTodayDateString = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const syncFinalizedEvaluationNotifications = async () => {
  if (Number(is_hr) !== 1) {
    return;
  }

  try {
    await notifStore.syncDailyFinalizedEvaluationNotifications({
      date: getTodayDateString(),
      EmpID: emp_id.value,
    });
  } catch {
    // The notification list can still load if the daily sync endpoint is unavailable.
  }
};

const getNotifications = async () => {
  const response = await notifStore.getNotifications(emp_id?.value);
  const data = countByType(response);

  return data;
};

const refreshNotifications = async () => {
  rows.value = await getNotifications();
  counter.value = rows.value.length;
};

const markAllAsRead = async () => {
  await notifStore.markNotificationsAsRead(emp_id.value);

  try {
    $q.notify({
      type: "positive",
      message: `Marked all notifications as read.`,
    });

    await refreshNotifications();
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }
};

function countByType(objList) {
  const counts = {};

  objList.forEach((obj) => {
    if (counts[obj.transaction_type]) {
      counts[obj.transaction_type]++;
    } else {
      counts[obj.transaction_type] = 1;
    }
  });

  return Object.entries(counts).map(([transaction_type, count]) => {
    return { transaction_type, count };
  });
}

onMounted(async () => {
  emp_id.value = await SessionStorage.getItem("hr_emp_id");
  if (emp_id.value == null && emp_id.value == undefined) {
    window.location.reload();
    return;
  } else {
    await syncFinalizedEvaluationNotifications();
    await refreshNotifications();
  }
});

onMounted(() => {
  window.addEventListener(
    "peoplehub:notifications-refresh",
    refreshNotifications
  );
});

onUnmounted(() => {
  window.removeEventListener(
    "peoplehub:notifications-refresh",
    refreshNotifications
  );
});

const route_directory = {
  1: "hr-route-skip-level-dashboard",
  2: "hr-route-manpower-request-dashboard",
  3: "hr-route-manpower-request-dashboard",
  4: "hr-route-coe-approval-dashboard",
  5: "hr-route-entry-interview-dashboard",
  6: "hr-route-posted-exit-interview-dashboard",
  7: "hr-route-approval-dashboard",
  8: "hr-route-scheduled-leave-approval-dashboard",
  9: "hr-route-suspension-entry-approval-dashboard",
  12: "hr-route-staff-schedule-approval-dashboard",
  13: "hr-route-refinalization-request-approval-dashboard",
  14: "hr-route-request-email-dashboard",
  15: "hr-route-request-assessment-dashboard",
  16: "hr-route-new-suspensions-dashboard",
  17: "hr-route-leave-edit-requests-approval-dashboard",
  18: "hr-route-non-reporting-employee-approval-dashboard",
  19: "hr-route-calamity-enrollment-approval-dashboard",
  20: "hr-route-evaluation-delete-request-approval-dashboard",
  21: "hr-route-evaluation-monitoring-dashboard",
  22: "hr-route-backdated-filing-approval-dashboard",
  23: "hr-route-request-for-removal-of-filed-suspension-approval-dashboard",
  24: "hr-route-unrendered-suspensions-dashboard",
  25: "hr-route-parental-leave-sharing-requests-dashboard",
};

const handleRedirect = (type) => {
  if (Number(type) === 21) {
    router.push({
      name: route_directory[type],
      query: {
        tab: "done",
        finalized_date: getTodayDateString(),
      },
    });
    return;
  }

  if (
    type == 4 ||
    type == 7 ||
    type == 8 ||
    type == 9 ||
    type == 12 ||
    type == 13 ||
    type == 14 ||
    type == 15 ||
    type == 16 ||
    type == 17 ||
    type == 18 ||
    type == 19 ||
    type == 20 ||
    type == 22 ||
    type == 23 ||
    type == 24 ||
    type == 25
  ) {
    router.push({
      name: route_directory[type],
      params: { type: type, empid: emp_id.value },
    });
  } else {
    router.push({
      name: route_directory[type],
    });
  }
};
</script>

<template>
  <div class="q-py-sm q-px-sm">
    <HelpButton />
    <!-- Notif -->
    <q-btn
      title="Notifications"
      icon="notifications"
      dense
      round
      flat
      class="self-end bg-primary"
    >
      <q-badge color="red" floating rounded>{{ counter }}</q-badge>
      <q-menu transition-show="flip-right" transition-hide="flip-left">
        <q-list
          v-if="counter > 0"
          bordered
          style="min-width: 300px; max-height: 500px"
        >
          <q-item
            clickable
            v-ripple
            v-for="data in rows"
            :key="data.id"
            @click="() => handleRedirect(data.transaction_type)"
          >
            <q-item-section side class="text-weight-bolder">
              <div>
                <q-icon color="primary" name="info" />
                {{ data.count + " " + type[data.transaction_type] }}
              </div>
            </q-item-section>
            <q-item-section class="absolute-right">
              <q-icon color="primary" name="more_vert" />
            </q-item-section>
          </q-item>
          <q-item clickable v-ripple @click="markAllAsRead()">
            <q-item-section side class="text-weight-bolder text-black">
              <div>Mark All as read.</div>
            </q-item-section>
          </q-item>
        </q-list>

        <!-- if no notif -->
        <q-list
          v-if="counter == 0"
          bordered
          style="min-width: 300px; max-height: 500px"
        >
          <q-item clickable v-ripple>
            <q-item-section side class="text-weight-bolder">
              <div>No notifications.</div>
            </q-item-section>
          </q-item>
        </q-list>
      </q-menu>
    </q-btn>
  </div>
</template>
