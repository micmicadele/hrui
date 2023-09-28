<script setup>
import { toRefs, onMounted, ref } from "vue";
import CardContainer from "./CardContainer.vue";
import { useUtilityStore } from "";
const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);

const branches = ref([]);
const options = ref([]);
const employees = ref([]);

const utilityStore = useUtilityStore();

const getEmployees = async () => {
  const response = await utilityStore.getActiveEmployees();
  return response;
};
const getBranches = async () => {
  const response = await utilityStore.getAllBranches();
  return response;
};

const filterFn = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    options.value = employees.value.filter(
      (v) => v.wname.toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

onMounted(async () => {
  branches.value = await getBranches();
  options.value = await getEmployees();
  employees.value = await getEmployees();
});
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

        <q-select
          outlined
          class="col-12 q-py-md q-px-md"
          :options="branches"
          label="Select Division"
          v-model="dialog.data.division"
          option-label="brloc"
          option-value="brloc"
          emit-value
          map-options
        />
        <q-select
          use-input
          outlined
          class="col-12 q-py-md q-px-md"
          :options="options"
          hide-selected
          fill-input
          label="Select Employee"
          v-model="data.data.empid"
          @filter="filterFn"
          option-label="wname"
          option-value="EmpID"
          emit-value
          map-options
        >
          <template v-slot:no-option>
            <q-item>
              <q-item-section class="text-black"> No results </q-item-section>
            </q-item>
          </template>
        </q-select>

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
