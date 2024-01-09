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
  const response = await utilityStore.getAllBranches();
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
            color="indigo-14"
            inline
          />
        </div>
        <div
          class="col-12 text-center q-pa-lg"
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
        <q-card-actions>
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
            color="indigo-14"
            @click="dialog.action"
            v-close-popup
          />
        </q-card-actions>
      </div>
    </CardContainer>
  </q-dialog>
</template>
