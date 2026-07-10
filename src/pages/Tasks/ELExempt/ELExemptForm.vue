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
  response.push({
    brloc: "All",
    brcode: "all",
  });

  //sort response
  response.sort((a, b) => a.brloc.localeCompare(b.brloc));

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
      <p class="text-subtitle2">EL Exemption Details</p>
      <div class="row">
        <q-select
          outlined
          class="col-xs-12 col-md-4 q-pa-md"
          :options="branches.main"
          @filter="filterFn"
          label="Select Division"
          v-model="data.divisions"
          option-label="brloc"
          option-value="brloc"
          use-input
          hide-selected
          fill-input
          emit-value
          map-options
        />
        <q-input
          class="col-xs-12 col-md-4 q-pa-md"
          label="Date From"
          outlined
          v-model="data.fromDate"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.fromDate" mask="YYYY-MM-DD">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
        <q-input
          class="col-xs-12 col-md-4 q-pa-md"
          label="Date To"
          outlined
          v-model="data.toDate"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.toDate" mask="YYYY-MM-DD">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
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
