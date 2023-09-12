<script setup>
import { onMounted, ref } from "vue";
// import { useNotificationStore } from "src/stores/notifications/notif-store";
// import { types } from "src/hooks/status";
// import { useRouter } from "vue-router";

const rows = ref([]);
// const router = useRouter();
// const notifStore = useNotificationStore();//
const counter = ref(0);
// const getNotifications = async () => {
//   const response = await notifStore.getNotifs();
//   const data = countByType(response);
//   console.log(data);
//   return data;
// };

// function countByType(objList) {
//   const counts = {};

//   objList.forEach((obj) => {
//     if (counts[obj.transaction_type]) {
//       counts[obj.transaction_type]++;
//     } else {
//       counts[obj.transaction_type] = 1;
//     }
//   });

//   return Object.entries(counts).map(([transaction_type, count]) => {
//     return { transaction_type, count };
//   });
// }

// onMounted(async () => {
//   rows.value = await getNotifications();
//   counter.value = rows.value.length;
// });

// const handleRedirect = (type) => {
//   router.push({
//     name: "route-notif-dashboard",
//     params: { id: type },
//   });
// };
//
</script>

<template>
  <div class="q-py-sm q-px-sm">
    <q-btn
      title="Notifications"
      icon="notifications"
      dense
      round
      flat
      class="self-end bg-indigo-14"
    >
      <q-badge v-if="counter > 0" color="red" floating rounded>{{
        counter
      }}</q-badge>
      <q-menu transition-show="flip-right" transition-hide="flip-left">
        <q-list
          v-if="counter > 0"
          bordered
          style="min-width: 300px; max-height: 500px"
        >
          <q-item clickable v-ripple v-for="data in rows" :key="data.id">
            <q-item-section side class="text-weight-bolder">
              <div>
                <q-icon color="accent" name="info" />
                {{ data.count + " " + types[data.transaction_type] }}
              </div>
            </q-item-section>
            <q-item-section class="absolute-right">
              <q-icon color="primary" name="more_vert" />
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
              <div>No notifications yet.</div>
            </q-item-section>
          </q-item>
        </q-list>
      </q-menu>
    </q-btn>
  </div>
</template>
