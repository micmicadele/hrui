<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";
import { onMounted, ref, toRefs } from "vue";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);

const options = ref([]);
const employees = ref([]);
const utilityStore = useUtilityStore();

const getDetails = async () => {
  const response = await utilityStore.getActiveEmployees();
  return response;
};

const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};

const filterFn = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    options.value = employees.value.filter(
      (v) => v.wname.toLocaleLowerCase().indexOf(needle) > -1,
    );
  });
};

onMounted(async () => {
  employees.value = await getDetails();
  options.value = await getDetails();
});
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Approver Details</p>
      <div class="row">
        <q-select
          use-input
          outlined
          class="col-12 q-pa-md"
          :options="options"
          label="Employee"
          v-model="data.EmpId"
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

        <!-- supervisor -->

        <q-select
          use-input
          outlined
          clearable
          class="col-12 q-pa-md"
          :options="options"
          hide-selected
          fill-input
          label="First Approver"
          v-model="data.Supervisor"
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

        <!-- Manager -->
        <q-select
          use-input
          clearable
          outlined
          class="col-12 q-pa-md"
          :options="options"
          :readonly="!data.Supervisor"
          hide-selected
          fill-input
          label="Second Approver"
          v-model="data.Manager"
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

        <!-- Executive1 -->
        <q-select
          use-input
          outlined
          clearable
          class="col-12 q-pa-md"
          :options="options"
          hide-selected
          fill-input
          :readonly="!data.Manager"
          label="Third Approver"
          v-model="data.Executive1"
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
        <!-- Executive2 -->
        <q-select
          use-input
          outlined
          clearable
          class="col-12 q-pa-md"
          :options="options"
          hide-selected
          :readonly="!data.Executive1"
          fill-input
          label="Fourth Approver"
          v-model="data.Executive2"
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
        <!-- Executive3 -->
        <q-select
          clearable
          use-input
          outlined
          class="col-12 q-pa-md"
          :options="options"
          hide-selected
          fill-input
          :readonly="!data.Executive2"
          label="Fifth Approver"
          v-model="data.Executive3"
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
        <!-- category -->
        <q-select
          use-input
          outlined
          class="col-12 q-pa-md"
          :options="[
            {
              label: 'CEO / President / EVP-GM',
              value: 'CEO / President / EVP-GM',
            },
            {
              label: 'Asst. EVP-GM / SVP / VP / AVP',
              value: 'Asst. EVP-GM / SVP / VP / AVP',
            },
            {
              label:
                'Managers / Legal Officers / Supervisors / Trainers / Auditors / Engineers / Reporters',
              value:
                'Managers / Legal Officers / Supervisors / Trainers / Auditors / Engineers / Reporters',
            },
            { label: 'Other Employees', value: 'Other Employees' },
          ]"
          hide-selected
          fill-input
          label="Category"
          v-model="data.CategDesc"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        >
          <template v-slot:no-option>
            <q-item>
              <q-item-section class="text-black"> No results </q-item-section>
            </q-item>
          </template>
        </q-select>
      </div>

      <div align="right">
        <q-btn
          :label="dialog.label"
          :icon="dialog.icon"
          color="primary"
          @click="showDialog"
          :loading="submitting"
        />
      </div>
    </CardContainer>
    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
  </q-form>
</template>
