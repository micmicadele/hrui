<script setup>
import { onBeforeUnmount, ref } from "vue";
import { useChartStore } from "src/stores/Tasks/OrgChart/org-chart-store";

const props = defineProps({ employee: { type: Object, required: true } });
const chartStore = useChartStore();
const show = ref(false);
const loading = ref(false);
const loaded = ref(false);
const error = ref("");
const responsibilities = ref([]);
let timer;

async function load() {
  if (loading.value || loaded.value) return;
  loading.value = true;
  error.value = "";
  try {
    const result = await chartStore.getJobDescriptionOfEmployee(
      props.employee.empid
    );
    responsibilities.value = result.jd || [];
    loaded.value = true;
  } catch {
    error.value = "Unable to load job responsibilities.";
  } finally {
    loading.value = false;
  }
}
function open() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    show.value = true;
    load();
  }, 350);
}
function close() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    show.value = false;
  }, 250);
}
function keepOpen() {
  clearTimeout(timer);
}
onBeforeUnmount(() => clearTimeout(timer));
defineExpose({ open, close });
</script>

<template>
  <q-menu
    v-model="show"
    no-parent-event
    no-focus
    no-refocus
    anchor="center right"
    self="center left"
    :offset="[12, 0]"
  >
    <q-card
      flat
      class="responsibilities-popup"
      @mouseenter="keepOpen"
      @mouseleave="close"
      @focusin="keepOpen"
      @focusout="close"
    >
      <q-card-section class="q-pb-sm">
        <div class="row no-wrap items-start">
          <div class="col">
            <div class="text-subtitle2">{{ employee.Name }}</div>
            <div class="text-caption text-grey-7">{{ employee.Position }}</div>
            <div v-if="employee.job_classification" class="text-caption">
              {{ employee.job_classification }}
            </div>
          </div>
          <q-btn
            flat
            round
            dense
            size="sm"
            icon="close"
            aria-label="Close responsibilities"
            @click="show = false"
          />
        </div>
      </q-card-section>
      <q-separator />
      <q-card-section aria-live="polite">
        <div class="text-weight-medium q-mb-sm">Job responsibilities</div>
        <div v-if="loading" class="text-grey-7">
          <q-spinner size="20px" class="q-mr-sm" />Loading responsibilities...
        </div>
        <div v-else-if="error">
          {{ error }}
          <q-btn flat dense color="primary" label="Retry" @click="load" />
        </div>
        <ul v-else-if="responsibilities.length" class="responsibility-list">
          <li v-for="(item, index) in responsibilities" :key="index">
            {{ item.attribute }}
          </li>
        </ul>
        <div v-else class="text-grey-7">No job responsibilities recorded.</div>
      </q-card-section>
    </q-card>
  </q-menu>
</template>

<style scoped>
.responsibilities-popup {
  width: 390px;
  max-width: 90vw;
  max-height: 65vh;
  overflow-y: auto;
}
.responsibility-list {
  margin: 0;
  padding-left: 20px;
}
.responsibility-list li {
  margin-bottom: 10px;
  white-space: pre-line;
  overflow-wrap: anywhere;
}
</style>
