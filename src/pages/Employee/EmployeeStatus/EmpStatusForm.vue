<script setup>
import CardContainer from "src/components/CardContainer.vue";
import EmployeeSelector from "src/components/Selectors/EmployeeSelector.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { toRefs, computed } from "vue";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);

const isDisabled = computed(() => {
  // Check if other inputs are filled
  return data.value.exclude !== null && data.value.exclude !== "";
});

const openPopup = (event) => {
  console.log(isDisabled.value);

  if (!isDisabled.value) {
    // Open the popup programmatically
    const popup = event.currentTarget.querySelector("q-popup-proxy");
    console.log(popup);
    if (popup && popup.show) popup.show(event);
  }
};

const showDialog = () => {
  if (data.value.reason === "") {
    this.$q.notify({
      type: "negative",
      message: "Please select a reason.",
    });
  } else {
    dialog.value.show = true;
  }
};
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <div class="row">
        <EmployeeSelector
          :data="data"
          :css="'col-xs-12 col-md-4'"
          :customLabel="'Employee'"
        />
      </div>
      <div class="row">
        <q-select
          outlined
          label="Select Reason"
          class="col-xs-12 col-md-6 col-lg-3 q-pa-md"
          :options="[
            'AWOL',
            'RETIRED',
            'DECEASED',
            'RESIGNED',
            'NEW HIRED',
            'SICK LEAVE',
            'SUSPENSION',
            'TERMINATED',
            'RETRENCHED',
            'RETURN TO WORK',
            'END OF CONTRACT',
            'MATERNITY LEAVE',
            'EXHAUSTED VL/SL CREDIT',
          ]"
          fill-input
          v-model="data.reason"
          emit-value
        >
          <template v-slot:no-option>
            <q-item>
              <q-item-section class="text-black"> No results </q-item-section>
            </q-item>
          </template>
        </q-select>
        <q-input
          class="col-xs-12 col-md-6 col-lg-3 q-pa-md"
          label="Separation Date"
          outlined
          readonly
          v-model="data.separation"
          @click="openPopup"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer" @click="openPopup">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
                ref="popup"
              >
                <q-date v-model="data.separation" mask="YYYY-MM-DD">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
        <q-input
          class="col-xs-12 col-md-6 col-lg-3 q-pa-md"
          label="Include to payroll"
          outlined
          readonly
          v-model="data.include"
          @click="openPopup"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer" @click="openPopup">
              <q-popup-proxy
                v-if="!isDisabled"
                cover
                transition-show="scale"
                transition-hide="scale"
                ref="popup"
              >
                <q-date v-model="data.include" mask="YYYY-MM-DD">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>

        <q-input
          class="col-xs-12 col-md-6 col-lg-3 q-pa-md"
          label="Exclude to payroll"
          outlined
          readonly
          v-model="data.exclude"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.exclude" mask="YYYY-MM-DD">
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
          type="textarea"
          class="col-12 q-pa-md"
          label="Remarks"
          v-model="data.remarks"
        />
      </div>
      <div align="right">
        <q-btn
          class="q-ma-md"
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
