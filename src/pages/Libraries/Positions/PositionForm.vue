<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useJobClassStore } from "src/stores/Libraries/JobClass/job-class-store";
import { onMounted, reactive, toRefs } from "vue";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);

const selectData = reactive({
  class: [],
  dump_class: [],
});

const jobClassStore = useJobClassStore();

const getDetails = async () => {
  const response = await jobClassStore.getAllJobClass();
  selectData.class = selectData.dump_class = response;
  return;
};

const filterFn = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    selectData.class = selectData.dump_class.filter(
      (v) => v.job_classification.toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};

onMounted(async () => {
  await getDetails();
});
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Position Information</p>
      <div class="row">
        <q-input
          outlined
          class="col-xs-12 col-md-6 q-pa-md"
          label="Position"
          v-model="data.Positn"
          lazy-rules
          :rules="[(val) => (val && val.length > 0) || 'Position is Required']"
        />
        <q-select
          outlined
          fill-input
          use-input
          hide-selected
          class="col-xs-12 col-md-6 q-pa-md"
          @filter="filterFn"
          :options="selectData.class"
          label="Select Job Class"
          v-model="data.job_classification"
          option-label="job_classification"
          option-value="job_classification"
          emit-value
          map-options
        >
          <template v-if="data.job_classification" v-slot:append>
            <q-icon
              name="cancel"
              @click.stop.prevent="data.job_classification = null"
              class="cursor-pointer"
            /> </template
        ></q-select>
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
