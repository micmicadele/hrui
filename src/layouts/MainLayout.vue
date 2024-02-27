<script setup>
import { ref } from "vue";
import EssentialLink from "src/components/EssentialLink.vue";
import hr_logo from "src/assets/hrv2_logo.png";
import NotifBanner from "src/components/NotifBanner.vue";
import SelectRoute from "src/components/Selectors/SelectRoute.vue";

const drawer = ref(false);
</script>

<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated class="bg-primary">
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
        <q-space />
        <SelectRoute v-bind:class="'mobile-hide'" />
        <q-space />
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
      style="
        height: calc(100% - 150px);
        margin-top: 150px;
        border-right: 1px solid #ddd;
      "
    >
      <q-img class="absolute-top" :src="hr_logo" style="height: 150px"> </q-img>
      <EssentialLink />
    </q-drawer>

    <q-page-container>
      <q-page padding>
        <router-view />
      </q-page>
    </q-page-container>
  </q-layout>
</template>
