<script setup>
import { ref } from "vue";
import EssentialLink from "src/components/EssentialLink.vue";
import hr_logo from "src/assets/hrv2_logo.png";
import NotifBanner from "src/components/NotifBanner.vue";
import HelpButton from "src/components/HelpButton.vue";
// const name = SessionStorage.getItem("user_name");
// const emp_id = SessionStorage.getItem("auth-store");

// const employeeApi = ref("http://172.28.1.2/photo");
// const userImage = ref("");

// const checkUserImage = (imageSrc, good, bad) => {
//   var img = new Image();
//   img.onload = good;
//   img.onerror = bad;
//   img.src = imageSrc;
// };

// onMounted(() => {
//   checkUserImage(
//     `${employeeApi.value}/${emp_id}.jpg`,
//     function () {
//       userImage.value = `${employeeApi.value}/${emp_id}.jpg`;
//     },
//     function () {
//       userImage.value = `${employeeApi.value}/${emp_id}.png`;
//     }
//   );
// });

const drawer = ref(false);
</script>

<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated class="bg-indigo-14">
      <q-toolbar>
        <q-btn
          flat
          @click="drawer = !drawer"
          round
          dense
          icon="menu"
          class="text-white"
        />
        <span class="text-weight-bold">HUMAN RESOURCES</span>
        <q-toolbar-title class="text-right">
          <NotifBanner />
        </q-toolbar-title>
      </q-toolbar>
    </q-header>

    <q-drawer
      v-model="drawer"
      show-if-above
      :width="225"
      :breakpoint="500"
      bordered
      class="bg-white"
    >
      <q-scroll-area
        style="
          height: calc(100% - 150px);
          margin-top: 150px;
          border-right: 1px solid #ddd;
        "
      >
        <EssentialLink />
      </q-scroll-area>
      <q-img class="absolute-top" :src="hr_logo" style="height: 150px"> </q-img>
    </q-drawer>

    <q-page-container>
      <q-page padding>
        <router-view />
      </q-page>
    </q-page-container>
  </q-layout>
</template>
