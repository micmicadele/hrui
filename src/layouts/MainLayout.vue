<script setup>
import { ref } from "vue";
import EssentialLink from "src/components/EssentialLink.vue";

const drawer = ref(false);
</script>

<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated class="bg-indigo-14">
      <q-toolbar>
        <q-btn flat @click="drawer = !drawer" round dense icon="menu" />
        <q-toolbar-title class="text-right">
          <span class="text-bold text-italic text-overline"
            >Human Resources v2</span
          >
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
      <q-scroll-area class="fit">
        <EssentialLink />
      </q-scroll-area>
    </q-drawer>

    <q-page-container>
      <q-page padding>
        <router-view />
      </q-page>
    </q-page-container>
  </q-layout>
</template>
