<script setup>
import { toRefs } from "vue";

const props = defineProps({
  data: Object,
});

const { data } = toRefs(props);
</script>

<template>
  <p class="text-subtitle2">
    Late Arrival Consideration - (Waiver from Disciplinary Action and Late
    Deduction)
  </p>
  <div class="row">
    <q-input
      outlined
      label="Date of Late Arrival"
      class="col-xs-12 col-md-6 q-pa-md"
      v-model="data[data.type].trdate"
    >
      <template v-slot:prepend>
        <q-icon name="event" class="cursor-pointer">
          <q-popup-proxy cover transition-show="scale" transition-hide="scale">
            <q-card class="q-pa-md">
              <q-date flat v-model="data[data.type].trdate" mask="YYYY/MM/DD" />

              <div class="row justify-end q-mt-md">
                <q-btn v-close-popup label="Close" color="primary" flat />
              </div>
            </q-card>
          </q-popup-proxy>
        </q-icon>
      </template>
    </q-input>
    <q-input
      name="Reason"
      class="col-xs-12 col-md-6 q-pa-md"
      outlined
      label="Reason"
      v-model="data[data.type].reason"
    />
  </div>
</template>
