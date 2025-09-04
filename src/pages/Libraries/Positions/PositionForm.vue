<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useJobClassStore } from "src/stores/Libraries/JobClass/job-class-store";
import { onMounted, reactive, toRefs, ref } from "vue";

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
  validateForm();
  if (!validateForm()) {
    return;
  }

  dialog.value.show = true;

  dialog.value.action = action;
};

const addDescription = () => {
  data.value.job_description.push({
    desc: "",
    remarks: "",
    subDescription: [],
  });
};

const removeDescription = (index) => {
  data.value.job_description.splice(index, 1);
};

const addSubDescription = (index) => {
  data.value.job_description[index].subDescription.push({
    desc: "",
    remarks: "",
  });
};

const removeSubDescription = (descIndex, subIndex) => {
  data.value.job_description[descIndex].subDescription.splice(subIndex, 1);
};

const clearForm = () => {
  data.value.Positn = "";
  data.value.job_classification = "";
  data.value.job_description = [];
};

const validateForm = () => {
  let isValid = true;

  if (!data.value.Positn) {
    isValid = false;
    $q.notify({
      type: "negative",
      message: "Position is required",
    });
  }

  if (!data.value.job_classification) {
    isValid = false;
    $q.notify({
      type: "negative",
      message: "Job classification is required",
    });
  }

  return isValid;
};

onMounted(async () => {
  await getDetails();
});
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <!-- Header -->
      <q-card-section>
        <div class="text-h6">Job Description Form</div>
      </q-card-section>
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

      <q-separator />
      <q-separator />

      <!-- Description and Sub-description -->
      <q-card-section>
        <div class="text-body2 text-grey q-ma-sm">
          Please fill out the form below to add a job description.
        </div>
        <div
          v-for="(desc, index) in data.job_description"
          :key="index"
          class="q-mb-md"
        >
          <q-card class="q-pa-sm">
            <q-card-section>
              <div align="left">
                <q-btn
                  flat
                  class="q-mb-sm"
                  color="negative"
                  icon="close"
                  label="Remove"
                  @click="removeDescription(index)"
                />
              </div>
              <div class="row">
                <q-input
                  type="textarea"
                  class="col-xs-12 col-md-8 q-pa-md"
                  v-model="desc.desc"
                  :label="`${index + 1}. Description`"
                  outlined
                />
                <q-input
                  type="textarea"
                  class="col-xs-12 col-md-4 q-pa-md"
                  v-model="desc.remarks"
                  :label="`${index + 1}. Remarks`"
                  outlined
                />
              </div>
            </q-card-section>

            <q-separator class="q-mx-xl" />
            <q-card-section>
              <div
                v-for="(sub, subIndex) in desc.subDescription"
                :key="subIndex"
              >
                <div class="row q-ml-lg">
                  <q-btn
                    class="col-1"
                    flat
                    icon="delete"
                    color="red"
                    @click="removeSubDescription(index, subIndex)"
                  />
                  <q-input
                    type="textarea"
                    v-model="sub.desc"
                    :label="`${subIndex + 1}. Sub-description`"
                    outlined
                    class="col-xs-10 col-md-6 q-pa-md"
                  />
                  <q-input
                    type="textarea"
                    v-model="sub.remarks"
                    :label="`${subIndex + 1}. Sub-remarks`"
                    outlined
                    class="col-xs-12 col-md-4 q-pa-md"
                  />
                </div>
              </div>

              <div align="right">
                <q-btn
                  flat
                  color="primary"
                  icon="add"
                  label="Add Sub-question"
                  @click="addSubDescription(index)"
                />
              </div>
            </q-card-section>
          </q-card>
        </div>

        <q-btn
          flat
          color="primary"
          icon="add"
          label="Add Question"
          @click="addDescription"
        />
      </q-card-section>

      <q-separator />

      <!-- Actions -->
      <q-card-section align="right">
        <q-btn flat color="negative" label="Clear" @click="clearForm" />
        <q-btn color="primary" label="Save" @click="showDialog" />
      </q-card-section>
    </CardContainer>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
  </q-form>
</template>
