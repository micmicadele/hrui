<script setup>
import CardContainer from "../CardContainer.vue";
import { toRefs, onMounted, ref } from "vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);

const branches = ref([]);
const options = ref([]);

const utilityStore = useUtilityStore();

const getBranches = async () => {
  const response = await utilityStore.getAllBranches("all");

  branches.value = options.value = response;
  return;
};

const filterFn = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    branches.value = options.value.filter(
      (v) => v.brloc.toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

onMounted(async () => {
  await getBranches();
});
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent>
    <CardContainer>
      <q-card-section class="row items-center">
        <q-avatar :icon="dialog.icon" text-color="black" />
        <span class="q-ml-sm">{{ dialog.title }}</span>
      </q-card-section>
      <q-card-section class="row items-center">
        <q-select
          outlined
          fill-input
          use-input
          hide-selected
          @filter="filterFn"
          class="col-12 q-pa-md"
          :options="branches"
          label="Select Division"
          v-model="dialog.data.division"
          option-label="brloc"
          option-value="brloc"
          emit-value
          map-options
        />
        <q-select
          outlined
          class="col-12 q-pa-md"
          :options="[
            { label: +dialog.data.year - 1, value: +dialog.data.year - 1 },
            { label: +dialog.data.year, value: +dialog.data.year },
            { label: +dialog.data.year + 1, value: +dialog.data.year + 1 },
          ]"
          label="Select Year"
          v-model="dialog.data.year"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        >
          <template v-slot:append>
            <q-icon name="filter_alt" />
          </template>
        </q-select>
        <!-- Year -->
      </q-card-section>

      <q-card-actions align="right">
        <div>
          <q-btn
            dense
            flat
            label="Cancel"
            color="red"
            v-close-popup
            @click="() => (dialog.show = !dialog.show)"
          />
          <q-btn
            dense
            flat
            label="Filter"
            color="primary"
            @click="dialog.action"
            v-close-popup
          />
        </div>
      </q-card-actions>
    </CardContainer>
  </q-dialog>
</template>
