<script setup>
import { toRefs } from "vue";

const props = defineProps({
  data: Object,
});

const { data } = toRefs(props);
</script>

<template>
  <p class="text-subtitle2">Official Business Lunch</p>
  <div class="row">
    <q-input
      outlined
      label="Date and Time of OB Lunch"
      class="col-12 q-pa-md"
      v-model="data[data.type].OBDate"
    >
      <template v-slot:prepend>
        <q-icon name="event" class="cursor-pointer">
          <q-popup-proxy cover transition-show="scale" transition-hide="scale">
            <q-card class="q-pa-md">
              <div class="row items-center justify-end q-pa-sm">
                <q-date
                  flat
                  v-model="data[data.type].OBDate"
                  mask="YYYY/MM/DD HH:mm"
                />
                <q-time
                  flat
                  now-btn
                  v-model="data[data.type].OBDate"
                  mask="YYYY/MM/DD HH:mm"
                />
              </div>
              <div class="row justify-end q-mt-md">
                <q-btn v-close-popup label="Close" color="primary" flat />
              </div>
            </q-card>
          </q-popup-proxy>
        </q-icon>
      </template>
    </q-input>
  </div>

  <div class="row">
    <q-input
      type="textarea"
      outlined
      label="Purpose"
      class="col-12 q-pa-md"
      v-model="data.Purpose"
    >
    </q-input>
  </div>
</template>
