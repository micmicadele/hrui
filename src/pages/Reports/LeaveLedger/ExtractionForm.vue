<script setup>
import { useQuasar } from "quasar";
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import BranchSelector from "src/components/Selectors/BranchSelector.vue";
import { toRefs, ref, onMounted } from "vue";

const props = defineProps({
  data: Object,
  action: Function,
  submitting: Boolean,
});

const { data, action: extractButton, submitting } = toRefs(props);

const $q = useQuasar();

const actionType = async (type) => {
  data.value.type = type;

  if (data.value.to == "" || data.value.from == "") {
    $q.notify({
      type: "negative",
      message: `Please complete form!`,
    });

    return;
  }

  await extractButton.value();
};
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Extraction Parameters</p>
      <div class="row">
        <BranchSelector
          :data="data"
          :isRange="false"
          :css="'col-xs-12 col-md-4 q-pa-md'"
        />
        <q-select
          outlined
          class="col-xs-12 col-md-4 q-pa-md"
          :options="[
            { label: 'Monthly', value: 'Monthly' },
            { label: 'Semi-Monthly', value: 'Semi-Monthly' },
          ]"
          label="Pay Frequency"
          v-model="data.pay_freq"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
        <q-select
          outlined
          class="col-xs-12 col-md-4 q-pa-md"
          c
          :options="[
            { label: 'Active', value: 'Active' },
            { label: 'Inactive', value: 'Inactive' },
          ]"
          label="Employment Status"
          v-model="data.employment_status"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
      </div>
      <div class="row">
        <q-input
          readonly
          outlined
          label="Date From"
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          v-model="data.from"
        >
          <template v-slot:prepend>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.from" mask="YYYY-MM-DD">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
        <q-input
          readonly
          outlined
          label="Date To"
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          v-model="data.to"
        >
          <template v-slot:prepend>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.to" mask="YYYY-MM-DD">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
      </div>

      <div align="right">
        <q-btn-group push>
          <q-btn
            push
            label="Total Leave"
            color="primary"
            icon="description"
            @click="actionType('total')"
            :loading="submitting"
          />
          <q-btn
            push
            label="Paid (with Details)"
            color="orange"
            @click="actionType('detailed')"
            :loading="submitting"
          />
          <q-btn
            push
            label="Adjusted Leave"
            color="red"
            @click="actionType('adjusted')"
            :loading="submitting"
          />
        </q-btn-group>
      </div>
    </CardContainer>
  </q-form>
</template>
