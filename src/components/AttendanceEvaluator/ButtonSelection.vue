<script setup>
import PageWrapper from "../PageWrapper.vue";
import { toRefs, onMounted, ref } from "vue";
const props = defineProps({
  mainFunction: Function,
  subFunction: Function,
});

const { mainFunction, subFunction } = toRefs(props);
</script>

<template>
  <div class="bg-blue-7 q-mx-xs" style="border-radius: 4px">
    <q-btn-dropdown split @click="mainFunction" auto-close>
      <template v-slot:label>
        <div class="row items-center no-wrap">
          <div class="text-center">Extract</div>
        </div>
      </template>

      <q-list>
        <q-item clickable @click="subFunction('OB')">
          <q-item-section avatar>
            <q-avatar icon="commute" color="blue" text-color="white" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Business Trip</q-item-label>
          </q-item-section>
        </q-item>

        <q-item clickable @click="subFunction('BL')">
          <q-item-section avatar>
            <q-avatar icon="synagogue" color="blue" text-color="white" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Bereavement Leave</q-item-label>
          </q-item-section>
        </q-item>
        <q-item clickable @click="subFunction('PL')">
          <q-item-section avatar>
            <q-avatar
              icon="baby_changing_station"
              color="blue"
              text-color="white"
            />
          </q-item-section>
          <q-item-section>
            <q-item-label>Paternity Leave</q-item-label>
          </q-item-section>
        </q-item>
        <q-item clickable @click="subFunction('EL')">
          <q-item-section avatar>
            <q-avatar icon="directions_walk" color="blue" text-color="white" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Emergency Leave</q-item-label>
          </q-item-section>
        </q-item>
        <q-item clickable @click="subFunction('SL')">
          <q-item-section avatar>
            <q-avatar icon="sick" color="blue" text-color="white" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Sick Leave</q-item-label>
          </q-item-section>
        </q-item>
        <q-item clickable @click="subFunction('VL')">
          <q-item-section avatar>
            <q-avatar icon="cottage" color="blue" text-color="white" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Vacation Leave</q-item-label>
          </q-item-section>
        </q-item>
      </q-list>
    </q-btn-dropdown>
  </div>
</template>
