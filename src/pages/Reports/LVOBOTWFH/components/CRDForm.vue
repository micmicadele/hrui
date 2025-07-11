<script setup>
import moment from "moment";
import { onMounted, toRefs } from "vue";

const props = defineProps({
  data: Object,
});

const { data } = toRefs(props);
</script>

<template>
  <p class="text-subtitle2">Change Rest Day</p>
  <div class="row">
    <q-input
      outlined
      label="Scheduled Rest Day"
      class="col-xs-12 col-md-6 q-pa-md"
      v-model="data[data.type].Date1"
      mask="date"
      :rules="['date']"
    >
      <template v-slot:prepend>
        <q-icon name="event" class="cursor-pointer">
          <q-popup-proxy cover transition-show="scale" transition-hide="scale">
            <q-date v-model="data[data.type].Date1">
              <div class="row items-center justify-end">
                <q-btn v-close-popup label="Close" color="primary" flat />
              </div>
            </q-date>
          </q-popup-proxy>
        </q-icon>
      </template>
    </q-input>

    <q-input
      outlined
      label="New Rest Day"
      class="col-xs-12 col-md-6 q-pa-md"
      v-model="data[data.type].Date2"
      mask="date"
      :rules="['date']"
    >
      <template v-slot:prepend>
        <q-icon name="event" class="cursor-pointer">
          <q-popup-proxy cover transition-show="scale" transition-hide="scale">
            <q-date v-model="data[data.type].Date2">
              <div class="row items-center justify-end">
                <q-btn v-close-popup label="Close" color="primary" flat />
              </div>
            </q-date>
          </q-popup-proxy>
        </q-icon>
      </template>
    </q-input>
  </div>
  <div class="row">
    <q-input
      outlined
      type="textarea"
      label="Reason"
      class="col-12 q-pa-md"
      v-model="data[data.type].Reason"
    />
  </div>
</template>
