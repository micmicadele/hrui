<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";
import { toRefs, onMounted, reactive } from "vue";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);

const branches = reactive({
  main: [],
  dump: [],
});

const utilityStore = useUtilityStore();

const getBranches = async () => {
  const response = await utilityStore.getAllBranches("all");
  branches.main = branches.dump = response;
  return;
};

const filterFn = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    branches.main = branches.dump.filter(
      (v) => v.brloc.toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

onMounted(async () => {
  await getBranches();
});

const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Early Dismissal Details</p>
      <div class="row">
        <q-input
          outlined
          label="Date and Time of Dismissal"
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          v-model="data.dateDismiss"
        >
          <template v-slot:prepend>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-card class="q-pa-md">
                  <div class="row items-center justify-end q-pa-sm">
                    <q-date
                      flat
                      v-model="data.dateDismiss"
                      mask="YYYY/MM/DD HH:mm"
                    />
                    <q-time
                      flat
                      now-btn
                      v-model="data.dateDismiss"
                      mask="YYYY/MM/DD HH:mm"
                    />
                  </div>
                  <div class="row justify-end q-mt-md">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-card>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
        <q-input
          type="number"
          step="1"
          outlined
          label="Rendered Hours Required"
          class="col-xs-12 col-md-4 q-pa-md"
          v-model="data.hoursRequired"
        >
          <template v-slot:append>
            <q-icon flat round color="primary" name="help" class="q-ml-sm">
              <q-tooltip
                style="border: 1px solid black"
                class="bg-white text-black q-pa-md font-italic text-subtitle2 q-mr-md"
              >
                This represents the number of hours an employee is required to
                render in order for the undertime to be waived.
              </q-tooltip>
            </q-icon>
          </template>
        </q-input>
        <q-select
          outlined
          class="col-xs-12 col-md-4 q-pa-md"
          :options="branches.main"
          @filter="filterFn"
          label="Select Division"
          v-model="data.branch"
          option-label="brloc"
          use-input
          hide-selected
          fill-input
          option-value="brloc"
          emit-value
          map-options
        />
      </div>
      <div class="row">
        <q-input
          outlined
          type="textarea"
          class="col-12 q-pa-md"
          label="Reason"
          v-model="data.reason"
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
