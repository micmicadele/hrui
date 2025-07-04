<script setup>
import { toRefs } from "vue";

const props = defineProps({
  data: Object,
});

const { data } = toRefs(props);
</script>

<template>
  <p class="text-subtitle2">Undertime Application</p>
  <div class="row">
    <q-input
      outlined
      label="Date and Time of Undertime"
      class="col-xs-12 col-md-4 q-pa-md"
      v-model="data[data.type].UtDate"
    >
      <template v-slot:prepend>
        <q-icon name="event" class="cursor-pointer">
          <q-popup-proxy cover transition-show="scale" transition-hide="scale">
            <q-card class="q-pa-md">
              <div class="row items-center justify-end q-pa-sm">
                <q-date
                  flat
                  v-model="data[data.type].UtDate"
                  mask="YYYY/MM/DD HH:mm"
                />
                <q-time
                  flat
                  now-btn
                  v-model="data[data.type].UtDate"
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
      outlined
      label="Reason"
      class="col-xs-12 col-md-6 q-py-md q-px-md"
      v-model="data.Reason"
    >
    </q-input>
  </div>
</template>
