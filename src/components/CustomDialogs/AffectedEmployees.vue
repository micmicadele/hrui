<script setup>
import { toRefs, ref } from "vue";

const props = defineProps({
  data: Object,
});

const { data: propsData } = toRefs(props);
</script>
<template>
  <q-dialog v-model="propsData.show">
    <q-card>
      <q-card-section>
        <div class="row q-pa-sm text-black text-weight-bold text-h6">
          The following employees already have existing staff schedules within
          this period.
        </div>

        <div class="row q-pa-xs" v-for="dt in propsData.rows" :key="dt.EmpID">
          <q-chip color="amber" text-color="black" class="q-mr-xs">
            <q-avatar rounded icon="person"> </q-avatar>
            {{ dt.Wname }}
          </q-chip>
        </div>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>
