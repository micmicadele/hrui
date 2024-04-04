<script setup>
import PageWrapper from "../PageWrapper.vue";
import { toRefs, onMounted, ref } from "vue";

const props = defineProps({
  data: Object,
  mainFunction: Function,
  subFunction: Function,
  state: Boolean,
  is_finalized: Number,
});

const { data, mainFunction, subFunction, state, is_finalized } = toRefs(props);
</script>

<template>
  <div style="border-radius: 4px">
    <q-btn-dropdown
      :disable="state"
      class="bg-blue-7 q-mx-xs"
      split
      @click="mainFunction"
      auto-close
    >
      <template v-slot:label>
        <div class="row items-center no-wrap">
          <div class="text-center">Extract</div>
        </div>
      </template>

      <q-list class="q-pa-sm" align="left" style="font-size: medium">
        <q-item clickable @click="subFunction('OB')">
          <q-badge class="q-my-lg q-mx-sm" color="red" floating rounded>{{
            data.pending_ob.length + data.unedited_ob.length
          }}</q-badge>
          <q-item-section avatar>
            <q-avatar icon="commute" color="blue" text-color="white" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Business Trip</q-item-label>
          </q-item-section>
        </q-item>

        <q-item clickable @click="subFunction('BL')">
          <q-badge class="q-my-lg q-mx-sm" color="red" floating rounded>{{
            data.pending_bl.length
          }}</q-badge>
          <q-item-section avatar>
            <q-avatar icon="synagogue" color="blue" text-color="white" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Bereavement Leave</q-item-label>
          </q-item-section>
        </q-item>
        <q-item clickable @click="subFunction('PL')">
          <q-badge class="q-my-lg q-mx-sm" color="red" floating rounded>{{
            data.pending_pml.length
          }}</q-badge>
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
          <q-badge class="q-my-lg q-mx-sm" color="red" floating rounded>{{
            data.pending_el.length
          }}</q-badge>
          <q-item-section avatar>
            <q-avatar icon="directions_walk" color="blue" text-color="white" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Emergency Leave</q-item-label>
          </q-item-section>
        </q-item>
        <q-item clickable @click="subFunction('SL')">
          <q-badge class="q-my-lg q-mx-sm" color="red" floating rounded>{{
            data.pending_sl.length
          }}</q-badge>
          <q-item-section avatar>
            <q-avatar icon="sick" color="blue" text-color="white" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Sick Leave</q-item-label>
          </q-item-section>
        </q-item>
        <q-item clickable @click="subFunction('VL')">
          <q-badge class="q-my-lg q-mx-sm" color="red" floating rounded>{{
            data.pending_vl.length
          }}</q-badge>
          <q-item-section avatar>
            <q-avatar icon="cottage" color="blue" text-color="white" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Vacation Leave</q-item-label>
          </q-item-section>
        </q-item>
        <q-separator horizontal inset class="q-px-xl" />

        <q-item clickable @click="subFunction('TID')">
          <q-item-section avatar>
            <q-avatar icon="schedule" color="blue" text-color="white" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Edit Time ID</q-item-label>
          </q-item-section>
        </q-item>
        <q-item clickable @click="subFunction('Logs')">
          <q-item-section avatar>
            <q-avatar icon="work_history" color="blue" text-color="white" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Edit All Logs</q-item-label>
          </q-item-section>
        </q-item>
        <q-item
          clickable
          @click="subFunction('Finalize')"
          :disable="is_finalized == 1"
        >
          <q-item-section avatar>
            <q-avatar
              icon="verified"
              :color="is_finalized == 0 ? 'blue' : 'green'"
              text-color="white"
            />
          </q-item-section>
          <q-item-section>
            <q-item-label>{{
              is_finalized == 0 ? "Finalize DTR" : "DTR is Finalized"
            }}</q-item-label>
          </q-item-section>
        </q-item>
      </q-list>
    </q-btn-dropdown>
  </div>
</template>
