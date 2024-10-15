<script setup>
import { ref } from "vue";
import EssentialLink from "src/components/EssentialLink.vue";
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
      <EssentialLink />
    </q-drawer>

    <q-page-container>
      <q-page padding>
        <router-view />
      </q-page>
    </q-page-container>

    <q-footer reveal class="bg-white text-black">
      <q-separator width="100%" />
      <div class="row text-center q-col-gutter-lg q-py-sm q-px-md" width="100%">
        <span class="text-caption text-bold text-size-sm">
          <q-icon size="xs" name="copyright" /> Eternal Gardens MIS
          {{ new Date().getFullYear() }}
        </span>
        <q-space />
      </div>
    </q-footer>
  </q-layout>
</template>
