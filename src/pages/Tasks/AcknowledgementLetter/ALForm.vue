<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { toRefs, ref, onMounted } from "vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const options = ref([]);
const employees = ref([]);
const utilityStore = useUtilityStore();

const { data, action, dialog, submitting } = toRefs(props);

const getDetails = async () => {
  const response = await utilityStore.getAllEmployees();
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
      (v) => v.wname.toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

onMounted(async () => {
  employees.value = await getDetails();
  options.value = employees.value;
});

const groupOptions = [
  {
    label: "Tagalog",
    value: "tagalog",
  },
  {
    label: "English",
    value: "english",
  },
];
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Employee Information</p>
      <div class="row">
        <q-select
          use-input
          label="Select Employee"
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          :options="options"
          hide-selected
          fill-input
          v-model="data.empid"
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

        <q-select
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          :options="groupOptions"
          label="Language"
          v-model="data.language"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />

        <q-input
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          v-model="data.resignation_date"
          label="Date of Resignation"
        >
          <template v-slot:prepend>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.resignation_date" mask="YYYY-MM-DD">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>

        <q-input
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          v-model="data.notice"
          label="Days Notice Required"
        />

        <q-select
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          :options="[
            { label: 'Face to Face', value: 0 },
            { label: 'Zoom Meeting', value: 1 },
          ]"
          label="Interview Type"
          v-model="data.interview_type"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
        <q-input
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          v-model="data.interview_date"
          label="Interview Date"
        >
          <template v-slot:prepend>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.interview_date" mask="YYYY-MM-DD HH:mm">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>

          <template v-slot:append>
            <q-icon name="access_time" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-time v-model="data.interview_date" mask="YYYY-MM-DD HH:mm">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-time>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
      </div>
      <div class="row" v-if="data.interview_type == 1">
        <q-input
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          label="Meeting ID"
          v-model="data.meeting_id"
        />

        <q-input
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          label="Meeting Password"
          v-model="data.meeting_passcode"
        />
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
