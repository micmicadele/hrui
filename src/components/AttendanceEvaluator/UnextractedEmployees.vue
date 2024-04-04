<script setup>
import { toRefs, ref } from "vue";

const props = defineProps({
  data: Object,
});

const { data } = toRefs(props);
</script>
<template>
  <q-dialog v-model="data.show">
    <q-card>
      <q-card-section>
        <div
          class="row q-pa-xs justify-center text-black text-weight-bolder text-h6"
        >
          The Following Employees has not been extracted yet.
        </div>

        <div class="row q-pa-xs" v-for="dt in data.rows" :key="dt.EmpID">
          <q-chip color="light-gray">
            <q-avatar rounded icon="cancel"> </q-avatar>
            {{ dt.EmpID + " - " + dt.Wname }}
          </q-chip>
        </div>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>
