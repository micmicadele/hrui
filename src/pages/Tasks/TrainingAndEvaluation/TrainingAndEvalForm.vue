<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import TrainorSelector from "src/components/Selectors/TrainorSelector.vue";
import { toRefs, onMounted, reactive } from "vue";
import { type_of_event } from "./constants/options";
import { useUtilityStore } from "src/stores/Utilities/utility-store";

const props = defineProps({
  data: Object,
  bond_data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, bond_data, action, dialog, submitting } = toRefs(props);

const utilityStore = useUtilityStore();

const selectProps = reactive({
  division: [],
  div_opt: [],
});

const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};

const getDepartments = async () => {
  const response = await utilityStore.getAllBranches();

  selectProps.division = response;
  selectProps.div_opt = response;
};

const filterFn = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    selectProps.div_opt = selectProps.division.filter(
      (v) => v.brloc.toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

onMounted(async () => {
  await getDepartments();
});
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Event/Training Details</p>
      <!-- event details -->
      <div class="row">
        <q-checkbox
          class="col-md-2 q-px-md"
          v-model="data.select_attendees"
          label="Set Attendees"
        />
        <q-checkbox
          class="col-md-2 q-px-md"
          v-model="data.with_bond"
          label="With Bond"
        />
      </div>
      <div class="row">
        <q-input
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          label="Event/Training Name"
          v-model="data.event_name"
        />
        <q-input
          outlined
          label="Event/Training Date and Time"
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          v-model="data.event_date_time"
        >
          <template v-slot:prepend>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.event_date_time" mask="YYYY-MM-DD HH:mm">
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
                <q-time v-model="data.event_date_time" mask="YYYY-MM-DD HH:mm">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-time>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
      </div>
      <!-- speaker -->
      <div class="row">
        <TrainorSelector :data="data" :css="'col-xs-12 col-md-6'" />
        <q-select
          multiple
          outlined
          use-chips
          stack-label
          @filter="filterFn"
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          :options="selectProps.div_opt"
          label="Select Branches"
          v-model="data.Branch"
          option-label="brloc"
          option-value="brcode"
          use-input
          fill-input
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
      <div class="row">
        <!-- type and links -->
        <q-select
          outlined
          class="col-12 q-py-md q-px-md"
          :options="type_of_event"
          label="Interview Type"
          v-model="data.type_of_event"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
      </div>
      <div class="row" v-if="data.type_of_event == 2">
        <q-input
          outlined
          class="col-12 q-py-md q-px-md"
          label="Event/Training Location"
          v-model="data.location"
        />
      </div>
      <div class="row" v-if="data.type_of_event == 1">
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
          v-model="data.meeting_password"
        />
      </div>

      <!-- for bond -->
      <div class="row" v-if="data.with_bond == true">
        <p class="text-subtitle2 col-12 q-mt-md">Bond Details</p>
        <q-input
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          label="Subject"
          v-model="bond_data.Subject"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          label="CC:"
          v-model="bond_data.copy"
        />

        <!-- dates -->
        <q-input
          outlined
          range
          label="Bond Date"
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          v-model="bond_data.BondRange"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="bond_data.BondRange" mask="YYYY-MM-DD">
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
          label="Report Date"
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          v-model="bond_data.ReportDate"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="bond_data.ReportDate" mask="YYYY-MM-DD HH:mm">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
        <!-- remarks and amount -->
        <q-input
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          label="Amount"
          v-model="bond_data.Amount"
          type="number"
          step="any"
        />
        <q-select
          outlined
          class="col-xs-12 col-md-6 q-pa-md"
          :options="[
            {
              label:
                'The training fee covers meals (lunch and snacks), lecture materials and certificate of attendance.',
              value:
                'The training fee covers meals (lunch and snacks), lecture materials and certificate of attendance.',
            },
            {
              label:
                'The training fee covers lecture materials and certificate of attendance.',
              value:
                'The training fee covers lecture materials and certificate of attendance.',
            },
          ]"
          label="Remarks"
          v-model="data.Remarks"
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
