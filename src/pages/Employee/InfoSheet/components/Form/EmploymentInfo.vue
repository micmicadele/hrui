<script setup>
import CardContainer from "src/components/CardContainer.vue";
import { onMounted, reactive, toRefs } from "vue";
import {
  employmentLevel,
  employmentType,
  payFreq,
  reasonOfSeparation,
} from "../../constants/constants";
import { useInfoSheetStore } from "src/stores/Employee/InfoSheet/infosheet-store";
import { useJobClassStore } from "src/stores/Libraries/JobClass/job-class-store";

const props = defineProps({
  data: Object,
  isSubmitting: Boolean,
});

const { data } = toRefs(props);
const infoSheetStore = useInfoSheetStore();
const jobClassStore = useJobClassStore();
const libraries = reactive({
  //pstn
  positions: [],
  positions_copy: [],
  // dv
  divisions: [],
  divisions_copy: [],
  // dpt
  departments: [],
  departments_copy: [],
  // pco
  payco: [],
  payco_copy: [],
  //timeid
  time_id: [],
  time_id_copy: [],

  //job class
  class: [],
  class_copy: [],
});

const getDetails = async () => {
  const positions = await infoSheetStore.getLibraries("positions");
  const department = await infoSheetStore.getLibraries("departments");
  const time_id = await infoSheetStore.getLibraries("time-schedules");
  const payco = await infoSheetStore.getLibraries("paying-company");
  const divisions = await infoSheetStore.getLibraries("branches");
  const job_class = await jobClassStore.getAllJobClass();
  //add

  libraries.divisions = libraries.divisions_copy = divisions;
  libraries.departments = libraries.departments_copy = department;
  libraries.positions = libraries.positions_copy = positions;
  libraries.payco = libraries.payco_copy = payco;
  libraries.time_id = libraries.time_id_copy = time_id;
  libraries.class = libraries.class_copy = job_class;
};

const filterFn = (val, update, abort, type) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    switch (type) {
      case "job_classification":
        libraries.class = libraries.class_copy.filter(
          (v) => v.job_classification.indexOf(needle) > -1
        );
        break;
      case "positions":
        libraries.positions = libraries.positions_copy.filter(
          (v) => v.Positn.toLocaleLowerCase().indexOf(needle) > -1
        );
        break;
      case "departments":
        libraries.departments = libraries.departments_copy.filter(
          (v) => v.DeptName.toLocaleLowerCase().indexOf(needle) > -1
        );
        break;
      case "timeid":
        libraries.time_id = libraries.time_id_copy.filter((v) =>
          v.timeid.toString().toLowerCase().includes(needle)
        );
        break;
      case "payco":
        libraries.payco = libraries.payco_copy.filter(
          (v) => v.PayCo.toLocaleLowerCase().indexOf(needle) > -1
        );
        break;

      case "division":
        libraries.divisions = libraries.divisions_copy.filter(
          (v) => v.brloc.toLocaleLowerCase().indexOf(needle) > -1
        );
        break;
    }
  });
};

onMounted(async () => {
  await getDetails();
});

const sourceOfRecruitment = [
  "Indeed",
  "LinkedIn",
  "Jobstreet",
  "Facebook",
  "Job Fair",
  "Absorbed",
  "Referral",
  "Walk-in",
];
</script>

<template>
  <CardContainer>
    <p class="text-subtitle2">Employment & Payroll Information</p>
    <!-- basic ee employment -->
    <div class="row items center">
      <q-select
        dense
        outlined
        class="col-xs-12 col-md-3 q-pa-xs"
        label="Division"
        v-model="data.Division"
        use-input
        :options="libraries.divisions"
        hide-selected
        fill-input
        @filter="
          (val, update, abort) => filterFn(val, update, abort, 'division')
        "
        option-label="brloc"
        option-value="brloc"
        emit-value
        map-options
      >
        <template v-slot:no-option>
          <q-item>
            <q-item-section class="text-black"> No results </q-item-section>
          </q-item>
        </template>
      </q-select>

      <q-select
        dense
        outlined
        class="col-xs-12 col-md-3 q-pa-xs"
        label="Paying Company"
        v-model="data.PayCo"
        use-input
        :options="libraries.payco"
        hide-selected
        fill-input
        @filter="(val, update, abort) => filterFn(val, update, abort, 'payco')"
        option-label="PayCo"
        option-value="PayCo"
        emit-value
        map-options
      >
        <template v-slot:no-option>
          <q-item>
            <q-item-section class="text-black"> No results </q-item-section>
          </q-item>
        </template>
      </q-select>

      <q-select
        dense
        outlined
        class="col-xs-12 col-md-2 q-pa-xs"
        label="Department"
        v-model="data.Department"
        use-input
        :options="libraries.departments"
        hide-selected
        fill-input
        @filter="
          (val, update, abort) => filterFn(val, update, abort, 'departments')
        "
        option-label="DeptName"
        option-value="DeptName"
        emit-value
        map-options
      >
        <template v-slot:no-option>
          <q-item>
            <q-item-section class="text-black"> No results </q-item-section>
          </q-item>
        </template>
      </q-select>
      <q-select
        dense
        outlined
        class="col-xs-12 col-md-2 q-pa-xs"
        label="Position"
        v-model="data.Positn"
        use-input
        :options="libraries.positions"
        hide-selected
        fill-input
        @filter="
          (val, update, abort) => filterFn(val, update, abort, 'positions')
        "
        option-label="Positn"
        option-value="Positn"
        emit-value
        map-options
      >
        <template v-slot:no-option>
          <q-item>
            <q-item-section class="text-black"> No results </q-item-section>
          </q-item>
        </template>
      </q-select>
      <q-select
        dense
        outlined
        fill-input
        use-input
        hide-selected
        class="col-xs-12 col-md-2 q-pa-xs"
        @filter="
          (val, update, abort) =>
            filterFn(val, update, abort, 'job_classification')
        "
        :options="libraries.class"
        label="Job Classification"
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

    <div class="row items center">
      <q-input
        dense
        outlined
        class="col-xs-12 col-md-3 q-pa-xs"
        label="Date Hired"
        v-model="data.dHired"
        mask="date"
      >
        <template v-slot:append>
          <q-icon name="event" class="cursor-pointer">
            <q-popup-proxy
              cover
              transition-show="scale"
              transition-hide="scale"
            >
              <q-date v-model="data.dHired" mask="YYYY-MM-DD">
                <div class="row items-center justify-end">
                  <q-btn v-close-popup label="Close" color="primary" flat />
                </div>
              </q-date>
            </q-popup-proxy>
          </q-icon> </template
      ></q-input>
      <q-input
        dense
        outlined
        class="col-xs-12 col-md-3 q-pa-xs"
        label="Date of Permanency"
        v-model="data.permanency"
        mask="date"
      >
        <template v-slot:append>
          <q-icon name="event" class="cursor-pointer">
            <q-popup-proxy
              cover
              transition-show="scale"
              transition-hide="scale"
            >
              <q-date v-model="data.permanency" mask="YYYY-MM-DD">
                <div class="row items-center justify-end">
                  <q-btn v-close-popup label="Close" color="primary" flat />
                </div>
              </q-date>
            </q-popup-proxy>
          </q-icon> </template
      ></q-input>
      <q-input
        dense
        outlined
        list="sources"
        v-model="data.sourceOfRecruitment"
        class="col-xs-12 col-md-2 q-pa-xs"
        label="Source of Recruitment"
      />

      <datalist id="sources">
        <option v-for="item in sourceOfRecruitment" :key="item" :value="item">
          {{ item }}
        </option>
      </datalist>
      <q-input
        dense
        outlined
        class="col-xs-12 col-md-2 q-pa-xs"
        label="Date of Separation"
        v-model="data.separatedate"
        mask="date"
        readonly
      >
        <template v-slot:append>
          <q-icon name="event" class="cursor-pointer">
            <q-popup-proxy
              cover
              transition-show="scale"
              transition-hide="scale"
            >
              <q-date v-model="data.separatedate" mask="YYYY-MM-DD">
                <div class="row items-center justify-end">
                  <q-btn v-close-popup label="Close" color="primary" flat />
                </div>
              </q-date>
            </q-popup-proxy>
          </q-icon> </template
      ></q-input>
      <q-select
        dense
        outlined
        class="col-xs-12 col-md-2 q-pa-xs"
        label="Reason of Separation"
        readonly
        v-model="data.separatereason"
        :options="reasonOfSeparation"
        option-label="label"
        option-value="value"
        emit-value
        map-options
      />
    </div>

    <!-- other payroll info -->
    <div class="row items center">
      <q-select
        dense
        outlined
        class="col-xs-12 col-md-3 q-pa-xs"
        label="Pay Frequency"
        v-model="data.PayFreq"
        :options="payFreq"
        option-label="label"
        option-value="value"
        emit-value
        map-options
      />

      <q-select
        dense
        outlined
        class="col-xs-12 col-md-3 q-pa-xs"
        label="Level of Employment"
        v-model="data.LevelID"
        :options="employmentLevel"
        option-label="label"
        option-value="value"
        emit-value
        map-options
      />

      <q-select
        dense
        outlined
        class="col-xs-12 col-md-3 q-pa-xs"
        label="Employment Type"
        v-model="data.eStatus"
        :options="employmentType"
        option-label="label"
        option-value="value"
        emit-value
        map-options
      />
      <q-input
        dense
        outlined
        readonly
        class="col-xs-12 col-md-3 q-pa-xs"
        label="Employment Status"
        v-model="data.eRem"
      />
    </div>

    <!-- gov prems -->
    <div class="row items-center">
      <q-input
        dense
        outlined
        class="col-xs-12 col-md-3 q-pa-xs"
        label="SSS Number"
        v-model="data.SSSNo"
      />

      <q-input
        dense
        outlined
        class="col-xs-12 col-md-3 q-pa-xs"
        label="Philhealth Number"
        v-model="data.PhilHealthID"
      />

      <q-input
        dense
        outlined
        class="col-xs-12 col-md-3 q-pa-xs"
        label="HDMF Number"
        v-model="data.PAGNo"
      />
      <q-input
        dense
        outlined
        class="col-xs-12 col-md-3 q-pa-xs"
        label="TIN Number"
        v-model="data.TIN"
      />
    </div>

    <!-- others -->
    <div class="row items center">
      <q-select
        dense
        outlined
        use-input
        class="col-xs-12 col-md-3 q-pa-xs"
        label="Time Schedule"
        v-model="data.TimeID"
        :options="libraries.time_id"
        hide-selected
        fill-input
        @filter="(val, update, abort) => filterFn(val, update, abort, 'timeid')"
        option-label="description"
        option-value="timeid"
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
        dense
        outlined
        class="col-xs-12 col-md-3 q-pa-xs"
        label="ATM Account Number"
        v-model="data.atmAcctNum"
      />

      <q-input
        dense
        outlined
        class="col-xs-12 col-md-3 q-pa-xs"
        label="Pag-Ibig MP2 Acct No."
        v-model="data.pagIBIGMP2acctno"
      />

      <q-select
        dense
        outlined
        class="col-xs-12 col-md-3 q-pa-xs"
        label="Premiums Status"
        v-model="data.eSSSstat"
        :options="[
          { label: 'Active', value: 'Active' },
          { label: 'Inactive', value: 'Inactive' },
        ]"
        option-label="label"
        option-value="value"
        emit-value
        map-options
      />
    </div>

    <!-- deductions -->
    <div class="row items-center">
      <q-input
        dense
        outlined
        class="col-xs-12 col-md-3 q-pa-xs"
        label="Calamity Fund"
        type="number"
        v-model="data.BSalary"
      />
      <q-input
        dense
        outlined
        class="col-xs-12 col-md-3 q-pa-xs"
        label="HDMF Contribution"
        type="number"
        v-model="data.PAGCON"
      />
      <q-input
        dense
        outlined
        class="col-xs-12 col-md-3 q-pa-xs"
        label="Pag-Ibig MP2"
        type="number"
        v-model="data.PagIBIGMP2"
      />

      <q-input
        dense
        outlined
        class="col-xs-12 col-md-3 q-pa-xs"
        label="ECOLA"
        type="number"
        v-model="data.ECOLA1"
      />
    </div>
  </CardContainer>
</template>
