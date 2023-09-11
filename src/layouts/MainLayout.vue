<script setup>
import { onMounted, ref } from "vue";
import EssentialLink from "src/components/EssentialLink.vue";
import { SessionStorage } from "quasar";
import hr_logo from "src/assets/hrv2_logo.png";
import bg from "src/assets/bg.png";

const name = SessionStorage.getItem("user_name");
const emp_id = SessionStorage.getItem("auth-store");

const employeeApi = ref("http://172.28.1.2/photo");
const userImage = ref("");

const checkUserImage = (imageSrc, good, bad) => {
  var img = new Image();
  img.onload = good;
  img.onerror = bad;
  img.src = imageSrc;
};

onMounted(() => {
  checkUserImage(
    `${employeeApi.value}/${emp_id}.jpg`,
    function () {
      userImage.value = `${employeeApi.value}/${emp_id}.jpg`;
    },
    function () {
      userImage.value = `${employeeApi.value}/${emp_id}.png`;
    }
  );
});

const drawer = ref(false);
</script>

<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated class="bg-white">
      <q-toolbar>
        <q-btn
          flat
          @click="drawer = !drawer"
          round
          dense
          icon="menu"
          class="text-black"
        />
        <q-toolbar-title class="text-right">
          <q-img :src="hr_logo" style="height: 60px; max-width: 250px" />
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
      <q-img class="absolute-top" :src="bg" style="height: 150px">
        <div class="absolute-bottom bg-transparent">
          <q-avatar size="48px" class="q-mb-sm">
            <img :src="userImage" />
          </q-avatar>
          <div class="text-weight-bold text-black">{{ name }}</div>
        </div>
      </q-img>
    </q-drawer>

    <q-page-container>
      <q-page padding>
        <router-view />
      </q-page>
    </q-page-container>
  </q-layout>
</template>
