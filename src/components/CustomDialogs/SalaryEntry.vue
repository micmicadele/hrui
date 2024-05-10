<script setup>
import { toRefs } from "vue";
import { makeDateReadable } from "src/hooks/dateTimeFormatter";
import { ParseCurrency } from "src/hooks/peso-formatter";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);
</script>
<template>
  <q-dialog v-model="dialog.info_modal">
    <q-card style="width: 1100px; max-width: 80vw">
      <q-card-section>
        <div class="text-h6">Employee Salary Details</div>
        <div class="text-h4 q-mt-md q-pa-sm">
          ID #:{{ dialog.currentData.EmpID }}
        </div>
        <div class="text-h6 q-mt-md q-pa-sm">
          Level:{{ dialog.currentData.Level }}
        </div>
      </q-card-section>

      <q-card-section class="q-pt-none">
        <div class="row col-12">
          <div class="col-6 q-pa-sm">
            <div style="text-align: left; text-justify: inter-word">
              <div
                class="row q-px-sm sub-header text-weight-bold"
                style="font-size: medium"
              >
                Name of Employee: {{ dialog.currentData.Name }}
              </div>
              <div
                class="row q-px-sm sub-header text-weight-bold"
                style="font-size: medium"
              >
                Position:
                {{ dialog.currentData.Position }}
              </div>
              <div
                class="row q-px-sm sub-header text-weight-bold"
                style="font-size: medium"
              >
                Date Hired:
                {{ makeDateReadable(dialog.currentData.dHired) }}
              </div>
              <div
                class="row q-px-sm sub-header text-weight-bold"
                style="font-size: medium"
              >
                Payroll Cutoff:
                {{ dialog.currentData.PayrollCutoff }}
              </div>
            </div>
          </div>
          <div class="col-6 q-pa-sm">
            <div style="text-align: left; text-justify: inter-word">
              <div
                class="row q-px-sm sub-header text-weight-bold"
                style="font-size: medium"
              >
                Division: {{ dialog.currentData.Division }}
              </div>
              <div
                class="row q-px-sm sub-header text-weight-bold"
                style="font-size: medium"
              >
                Department:
                {{ dialog.currentData.Department }}
              </div>
              <div
                class="row q-px-sm sub-header text-weight-bold"
                style="font-size: medium"
              >
                ATM Group:
                {{ dialog.currentData.AtmGroup }}
              </div>
            </div>
          </div>
          <!-- SALARY DETAILS -->
          <div class="col-12 q-pa-sm q-mt-lg">
            <div class="row" style="text-align: left; text-justify: inter-word">
              <div
                class="col-sm-6 col-md-3 q-px-sm sub-header text-weight-bold"
                style="font-size: medium"
              >
                Basic Salary: <br />
                {{ ParseCurrency(dialog.currentData.BasicSalary) }}
              </div>
              <div
                class="col-sm-6 col-md-3 q-px-sm sub-header text-weight-bold"
                style="font-size: medium"
              >
                ECOLA:<br />

                {{ ParseCurrency(dialog.currentData.ECOLA) }}
              </div>
              <div
                class="col-sm-6 col-md-3 q-px-sm sub-header text-weight-bold"
                style="font-size: medium"
              >
                Allowance:<br />

                {{ ParseCurrency(dialog.currentData.Allowance) }}
              </div>
              <div
                class="col-sm-6 col-md-3 q-px-sm sub-header text-weight-bold"
                style="font-size: medium"
              >
                KTF Investor's Club:<br />

                {{ ParseCurrency(dialog.currentData.KTF_Investment) }}
              </div>
            </div>
          </div>
        </div>
      </q-card-section>

      <q-card-actions align="right" class="bg-white text-indigo-14">
        <q-btn
          flat
          label="OK"
          @click="() => (dialog.info_modal = !dialog.info_modal)"
          v-close-popup
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>
