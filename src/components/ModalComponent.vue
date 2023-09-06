<script setup>
import { toRefs } from "vue";
import PrintForm from "./PrintForm.vue";

const props = defineProps({
  data: Object,
  Name: String,
  openModal: Boolean,
});

const { data, Name, openModal } = toRefs(props);
</script>

<template>
  <q-dialog v-model="openModal" full-width full-height>
    <q-card>
      <q-card-section>
        <div class="text-h6">{{ Name }}</div>
      </q-card-section>

      <q-card-section class="q-pt-none">
        <PrintForm :data="data" :Name="Name" />
      </q-card-section>

      <q-card-actions align="right" class="bg-white text-teal">
        <q-btn flat label="OK" v-close-popup />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>
