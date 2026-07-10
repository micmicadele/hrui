<script setup>
import { toRefs, onMounted, ref } from "vue";
import CardContainer from "../CardContainer.vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);

const branches = ref([]);

const positions = ref([]);

const utilityStore = useUtilityStore();

const getPositions = async () => {
  const response = await utilityStore.getPositions();
  return response;
};
const getBranches = async () => {
  const response = await utilityStore.getAllBranches("all");
  return response;
};

onMounted(async () => {
  branches.value = await getBranches();

  positions.value = await getPositions();
});

const groupOptions = [
  {
    label: "Extract Applicants",
    value: "Applicants",
  },
  {
    label: "Extract Positions",
    value: "Positions",
  },
  {
    label: "Extract By Status",
    value: "Status",
  },
];

const statusChoices = [
  { value: 0, label: "For Sourcing" },
  {
    value: 1,
    label: "For Interview",
  },
  {
    value: 2,
    label: "For Pool",
  },
  {
    value: 3,
    label: "For Pre-Employment",
  },
  { value: 4, label: "Hired" },
  { value: 5, label: "For Approval" },
];
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent>
    <CardContainer>
      <div class="row">
        <q-card-section class="row items-center">
          <q-avatar :icon="dialog.icon" text-color="black" />
          <span class="q-ml-sm">{{ dialog.title }}</span>
        </q-card-section>
        <div class="col-12 text-center q-pa-lg">
          <q-option-group
            v-model="dialog.data.type"
            :options="groupOptions"
            color="primary"
            inline
          />
        </div>
        <div
          class="col-12 text-center q-px-lg"
          v-if="dialog.data.type == 'Applicants'"
        >
          <q-select
            outlined
            class="col-12 q-py-md q-px-md"
            :options="[
              { label: 'Eternal Crematory', value: 'Eternal Crematory' },
              { label: 'Eternal Chapels', value: 'Eternal Chapels' },
              { label: 'Eternal Gardens', value: 'Eternal Gardens' },
              { label: 'KIA', value: 'KIA' },
              { label: 'Terminal', value: 'Ventures' },
            ]"
            label="Select Company"
            v-model="dialog.data.company"
            option-label="label"
            option-value="value"
            emit-value
            map-options
          />
          <q-select
            outlined
            class="col-12 q-py-md q-px-md"
            :options="branches"
            label="Select Branch"
            v-model="dialog.data.branch"
            option-label="brloc"
            option-value="brloc"
            emit-value
            map-options
          />
          <q-select
            outlined
            class="col-12 q-py-md q-px-md"
            :options="positions"
            label="Select Position"
            v-model="dialog.data.position"
            option-label="Positn"
            option-value="Positn"
            emit-value
            map-options
          />
        </div>
        <div
          class="col-12 text-center q-px-lg"
          v-if="dialog.data.type == 'Status'"
        >
          <q-select
            outlined
            class="col-12 q-py-md q-px-md"
            :options="statusChoices"
            label="Select Status"
            v-model="dialog.data.status"
            option-label="label"
            option-value="value"
            emit-value
            map-options
          />
        </div>

        <div class="col-12">
          <q-card-actions align="right">
            <q-btn
              dense
              flat
              label="No"
              color="red"
              v-close-popup
              @click="() => (dialog.show = !dialog.show)"
            />
            <q-btn
              dense
              flat
              label="Generate"
              color="primary"
              @click="dialog.action"
              v-close-popup
            />
          </q-card-actions>
        </div>
      </div>
    </CardContainer>
  </q-dialog>
</template>
