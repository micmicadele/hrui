<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import SetAttendees from "./components/SetAttendees.vue";
import { toRefs, onMounted, reactive, watch } from "vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  isSubmitting: Boolean,
});

const { data, action, dialog, isSubmitting } = toRefs(props);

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
      <p class="text-subtitle2">Event Details</p>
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
      </div>
      <div class="row">
        <q-input
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          label="Event Name"
          v-model="data.event_name"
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
        <q-input
          outlined
          label="Event Date and Time Start"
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
          label="Event Date and Time End"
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

        <q-input
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          label="Event Location"
          v-model="data.location"
        />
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
