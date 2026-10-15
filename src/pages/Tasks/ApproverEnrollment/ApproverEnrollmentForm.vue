<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";
import { onMounted, ref, toRefs, reactive } from "vue";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);

const options = ref({
  employees: { main: [], dump: [] },
});

const utilityStore = useUtilityStore();

const getDetails = async () => {
  const response = await utilityStore.getActiveEmployees();
  options.value.employees.main = options.value.employees.dump = response;

  return;
};

const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};

const filterFn = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    options.value.employees.main = options.value.employees.dump.filter(
      (v) =>
        v.wname?.toLocaleLowerCase().includes(needle) ||
        String(v.EmpID ?? "")
          .toLocaleLowerCase()
          .includes(needle)
    );
  });
};

const form = reactive({
  Supervisor: {
    model: "Supervisor",
    label: "First Approver",
    disable: "",
    state: "supervisor",
  },
  Manager: {
    model: "Manager",
    label: "Second Approver",
    disable: "",
    state: "manager",
  },
  Executive1: {
    model: "Executive1",
    label: "Third Approver",
    disable: "",
    state: "executive1",
  },
  Executive2: {
    model: "Executive2",
    label: "Fourth Approver",
    disable: "",
    state: "executive2",
  },
  Executive3: {
    model: "Executive3",
    label: "Fifth Approver",
    disable: "",
    state: "executive3",
  },
});

onMounted(async () => {
  await getDetails();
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
          :options="options.employees.main"
          label="Employee"
          v-model="data.EmpId"
          @filter="filterFn"
          option-label="wname"
          option-value="EmpID"
          clearable
          emit-value
          map-options
        >
          <template v-slot:no-option>
            <q-item>
              <q-item-section class="text-black"> No results </q-item-section>
            </q-item>
          </template>

          <template v-slot:prepend>
            <q-icon name="person" class="q-mr-sm" />
          </template>
        </q-select>
      </div>
      <!-- supervisor -->
      <div v-if="data.EmpId" class="row row q-col-gutter-md q-pa-md">
        <!-- Approver Type -->
        <div class="col-12" v-for="(item, index) in form" :key="index">
          <q-card flat bordered class="q-pa-md">
            <div class="row items-center justify-between">
              <div>
                <div class="text-body1 text-weight-medium">
                  {{ item.label }}
                </div>

                <div class="text-caption text-grey-7">
                  Select whether the approver is from Eternal Group
                </div>
              </div>

              <div class="row items-center q-gutter-sm">
                <span class="text-body1 text-weight-medium"> Non-EGMPC </span>

                <q-toggle v-model="data.states[item.state]" color="primary">
                  <template v-slot:default>
                    <span class="text-caption">
                      {{ data.states[item.state] ? "Yes" : "No" }}
                    </span>
                  </template>
                </q-toggle>
              </div>
            </div>

            <q-separator class="q-my-md" />

            <!-- Employee -->
            <q-select
              v-if="!data.states[item.state]"
              use-input
              :readonly="!data.EmpId"
              outlined
              clearable
              :options="options.employees.main"
              v-model="data[item.model]"
              @filter="filterFn"
              option-label="wname"
              option-value="EmpID"
              emit-value
              map-options
              hide-selected
              fill-input
              label="Select Employee"
              hint="Search and select an approver"
            >
              <template v-slot:prepend>
                <q-icon name="person" />
              </template>

              <template v-slot:no-option>
                <q-item>
                  <q-item-section class="text-grey-7">
                    No employees found
                  </q-item-section>
                </q-item>
              </template>
            </q-select>

            <div v-else>
              <q-input
                class="q-mb-md"
                v-model="data[item.model]"
                outlined
                label="Name"
                hint="Name of the approver"
                :rules="[(val) => !!val || 'Name is required']"
              />
              <q-input
                v-model="data[item.model]"
                outlined
                label="Email"
                type="email"
                hint="Email Address of the approver"
                :rules="[
                  (val) => !!val || 'Email is required',
                  (val) =>
                    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) ||
                    'Enter a valid email address',
                ]"
              />
            </div>
          </q-card>
        </div>
      </div>
      <!-- category -->
      <div class="row">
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
          v-if="data.EmpId"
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
