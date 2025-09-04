<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import TrainorSelector from "src/components/Selectors/TrainorSelector.vue";
import SetAttendees from "./components/SetAttendees.vue";
import { toRefs, onMounted, reactive, watch } from "vue";
import { type_of_event, remarks_options } from "./constants/options";
import { useUtilityStore } from "src/stores/Utilities/utility-store";

const props = defineProps({
  data: Object,
  bond_data: Object,
  action: Function,
  dialog: Object,
  isSubmitting: Boolean,
});

const { data, bond_data, action, dialog, isSubmitting } = toRefs(props);

const utilityStore = useUtilityStore();

const selectProps = reactive({
  division: [],
  div_opt: [],
  questionnaire: [],
  quest_opt: [],
});

const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};

const getBranches = async () => {
  const response = await utilityStore.getAllBranches("all");

  selectProps.division = response;
  selectProps.div_opt = response;
};

const getAllQuestionnaires = async () => {
  const response = await utilityStore.getAllQuestionnaire();

  selectProps.questionnaire = response;
  selectProps.quest_opt = response;
};

const filterFn = (val, update, abort, type) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    switch (type) {
      case "div":
        selectProps.div_opt = selectProps.division.filter(
          (v) => v.brloc.toLocaleLowerCase().indexOf(needle) > -1
        );
        break;
      case "questions":
        selectProps.quest_opt = selectProps.questionnaire.filter(
          (v) => v.name.toLocaleLowerCase().indexOf(needle) > -1
        );
        break;
    }
  });
};

const setAttendeesProps = reactive({
  show: false,

  action: () => {
    if (data.value.selected_attendees.length == 0) {
      setAttendeesProps.show = false;
      data.value.select_attendees = false;
    } else {
      data.value.Branch = null;
      setAttendeesProps.show = false;
    }
  },
});

watch(
  () => data.value.select_attendees,
  async (newVal, oldVal) => {
    setAttendeesProps.show = data.value.select_attendees;
  }
);

const openAttendeesList = () => {
  setAttendeesProps.show = true;
};

onMounted(async () => {
  await getBranches();
  await getAllQuestionnaires();
});
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Event/Training Details</p>
      <!-- event details -->
      <div class="row">
        <q-checkbox
          v-if="data.selected_attendees == 0"
          class="col-md-2 q-px-md"
          v-model="data.select_attendees"
          label="Set Attendees"
        />
        <q-btn
          v-else
          class="col-md-2"
          icon="visibility"
          flat
          label="View Attendees"
          @click="openAttendeesList"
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
          class="col-12 q-py-md q-px-md"
          label="Event/Training Name"
          v-model="data.event_name"
        />
        <q-input
          outlined
          label="Event/Training Date and Time Start"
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
        <!-- end -->
        <q-input
          outlined
          label="Event/Training Date and Time End"
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          v-model="data.event_date_time_end"
        >
          <template v-slot:prepend>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date
                  v-model="data.event_date_time_end"
                  mask="YYYY-MM-DD HH:mm"
                >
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
                <q-time
                  v-model="data.event_date_time_end"
                  mask="YYYY-MM-DD HH:mm"
                >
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
          :disable="data.selected_attendees.length > 0"
          multiple
          outlined
          use-chips
          stack-label
          @filter="
            (val, update, abort) => {
              filterFn(val, update, abort, 'div');
            }
          "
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
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          :options="type_of_event"
          label="Interview Type"
          v-model="data.type_of_event"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
        <q-select
          outlined
          @filter="
            (val, update, abort) => {
              filterFn(val, update, abort, 'questions');
            }
          "
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          :options="selectProps.quest_opt"
          label="Select Questionnaire"
          v-model="data.questionnaire_id"
          option-label="name"
          option-value="head_uid"
          use-input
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
      <div class="row" v-if="data.type_of_event == 2">
        <q-input
          outlined
          class="col-12 q-py-md q-px-md"
          label="Event/Training Location"
          v-model="data.location"
        />
      </div>
      <div class="row" v-else>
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

        <!-- dates -->
        <q-input
          outlined
          range
          label="Start of Bond"
          class="col-xs-12 col-md-6 q-pa-md"
          v-model="bond_data.StartBond"
        >
          <template v-slot:prepend>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="bond_data.StartBond" mask="YYYY-MM-DD HH:mm">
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
          range
          label="End of Bond"
          class="col-xs-12 col-md-6 q-pa-md"
          v-model="bond_data.EndBond"
        >
          <template v-slot:prepend>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="bond_data.EndBond" mask="YYYY-MM-DD HH:mm">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
        <!-- cc -->
        <q-input
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          label="CC:"
          v-model="bond_data.copy"
        />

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
          class="col-12 q-pa-md"
          :options="remarks_options"
          label="Remarks"
          v-model="bond_data.Remarks"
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
          :loading="isSubmitting"
        />
      </div>
    </CardContainer>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
  </q-form>

  <!-- component for employee selection -->
  <SetAttendees :dialog="setAttendeesProps" :data="data" />
</template>
