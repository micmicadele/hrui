<script setup>
import { useQuasar } from "quasar";
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useJobClassStore } from "src/stores/Libraries/JobClass/job-class-store";
import { usePositionStore } from "src/stores/Libraries/Positions/position-store";
import { onMounted, reactive, toRefs, ref, watch } from "vue";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);

const $q = useQuasar();
const loading = ref(false);
const positionStore = usePositionStore();

const formData = reactive({
  Positn: "",
  job_classification: "",
  DivID: "",
  job_description: [],
});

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

const fetchPositionInfo = async () => {
  const response = await positionStore.getPosition(dialog.value.data?.PosID);

  const { data } = response;

  if (data) {
    Object.assign(formData, data);
  }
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

  formDialog.show = true;
};

const addDescription = () => {
  formData.job_description.push({
    desc: "",
    remarks: "",
    subDescription: [],
  });
};

const removeDescription = (index) => {
  formData.job_description.splice(index, 1);
};

const addSubDescription = (index) => {
  formData.job_description[index].subDescription.push({
    desc: "",
    remarks: "",
  });
};

const removeSubDescription = (descIndex, subIndex) => {
  formData.job_description[descIndex].subDescription.splice(subIndex, 1);
};

const clearForm = () => {
  formData.Positn = "";
  formData.job_classification = "";
  formData.job_description = [];
};

const validateForm = () => {
  let isValid = true;

  if (!formData.Positn) {
    isValid = false;
    $q.notify({
      type: "negative",
      message: "Position is required",
    });
  }

  return isValid;
};

const update = async () => {
  loading.value = true;

  const form = {
    ...formData,
  };

  try {
    const response = await positionStore.updatePosition(
      form,
      dialog.value.data?.PosID
    );

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }

  loading.value = false;
};

const formDialog = reactive({
  show: false,
  data: {},
  action: update,
  title: "Are you sure?",
  icon: "info",
  label: "Confirm",
});

onMounted(async () => {
  await getDetails();
});

watch(
  () => dialog.value.data?.PosID,
  async (newVal) => {
    if (!newVal) {
      return;
    }

    await fetchPositionInfo();
  }
);
</script>
<template>
  <q-dialog v-model="dialog.show" persistent>
    <q-card style="width: 920px; max-width: 94vw">
      <q-form @submit.prevent="update">
        <CardContainer>
          <!-- Header -->
          <q-card-section>
            <div class="text-h6">Job Description Form</div>
            <div align="right">
              <q-btn
                dense
                icon="close"
                color="red"
                @click="dialog.show = false"
              />
            </div>
          </q-card-section>
          <div class="row">
            <q-input
              outlined
              class="col-xs-12 col-md-6 q-pa-md"
              label="Position"
              readonly
              v-model="formData.Positn"
              lazy-rules
              :rules="[
                (val) => (val && val.length > 0) || 'Position is Required',
              ]"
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
              v-model="formData.job_classification"
              option-label="job_classification"
              option-value="job_classification"
              emit-value
              map-options
            >
              <template v-if="formData.job_classification" v-slot:append>
                <q-icon
                  name="cancel"
                  @click.stop.prevent="formData.job_classification = null"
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
              v-for="(desc, index) in formData.job_description"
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
      </q-form></q-card
    >
    <FormDialog :dialog="formDialog" />
  </q-dialog>
</template>
