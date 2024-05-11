<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { toRefs } from "vue";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);

const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Salary Information</p>
      <div class="row">
        <q-input
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          type="text"
          label="Name"
          v-model="data.Wname"
          readonly
        />
        <q-input
          outlined
          label="Payroll Cutoff"
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          v-model="data.PayrollCutoff"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.PayrollCutoff" mask="YYYY-MM-DD">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
        <q-select
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          :options="[
            { label: 'EGMPC', value: 1 },
            { label: 'BVMPC', value: 2 },
          ]"
          label="ATM Group"
          v-model="data.atmgroup"
          option-value="value"
          option-label="label"
          emit-value
          map-options
        />
      </div>
    </CardContainer>
    <CardContainer>
      <div class="row">
        <q-input
          outlined
          prefix="₱"
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          type="number"
          label="Basic Salary"
          v-model="data.BSAmt"
        />
        <q-input
          outlined
          prefix="₱"
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          type="number"
          label="Allowance"
          v-model="data.AllowT"
        />
        <q-input
          outlined
          prefix="₱"
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          type="number"
          label="ECOLA"
          v-model="data.ECOLA"
        />
        <q-input
          outlined
          prefix="₱"
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          type="number"
          label="Tax Shield"
          v-model="data.TShield"
        />
        <q-input
          outlined
          prefix="₱"
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          type="number"
          label="KTF Investor's Club"
          v-model="data.ktf_investment"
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
