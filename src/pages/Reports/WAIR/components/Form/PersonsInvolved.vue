<script setup>
import { useQuasar } from "quasar";
import { useWAIRStore } from "src/stores/Reports/WAIR/wair-store";
import { onMounted, reactive, ref, toRefs } from "vue";

const $q = useQuasar();
const is_contractor = ref(false);
const wairStore = useWAIRStore();
const props = defineProps({
  data: Object,
  title: String,
});
const { data, title } = toRefs(props);

const personnels = reactive({
  options: [],
  dump: [],
});
const accidentTypes = reactive({
  options: [],
  dump: [],
});

const temp_data = reactive({
  personnel: null,
  accident_type: null,
});

const handleRemoveEntry = (index) => {
  data.value.involvedEmployees.splice(index, 1);
};

const handleAddEntry = () => {
  if (
    data.value.involvedEmployees.some((e) => (e.name ?? e.personnel) == temp_data.personnel)
  ) {
    $q.notify({
      type: "negative",
      message: `Personnel already added.`,
    });
    return;
  }

  const emp_details = personnels.dump.find(
    (e) => e.value == temp_data.personnel
  );

  if (emp_details && !is_contractor.value) {
    const remarks = accidentTypes.options.find(
      (row) => row.value == temp_data.accident_type
    );
    data.value.involvedEmployees.push({
      ...emp_details,
      personnel: temp_data.personnel,
      reportable_illness: temp_data.accident_type,
      description: remarks?.label ?? "",
    });
  } else {
    data.value.involvedEmployees.push({
      personnel: temp_data.personnel,
      reportable_illness: temp_data.accident_type,
    });
  }

  temp_data.personnel = null;
  temp_data.accident_type = null;
};

const getDetails = async () => {
  try {
    const types = await wairStore.fetching("accident-types", 1);
    if (types && types.data) {
      accidentTypes.options.splice(
        0,
        accidentTypes.options.length,
        ...types.data.map((item) => ({
          label: item.accident_type,
          value: item.code,
        }))
      );
      accidentTypes.dump = [...accidentTypes.options];
    }
  } catch (e) {
    console.error("Failed to load accident types", e);
  }

  try {
    const personnelsResult = await wairStore.fetching("personnels");
    if (personnelsResult && personnelsResult.data) {
      personnels.dump = personnelsResult.data.map((item) => ({
        label: item.name,
        value: item.name,
        ...item,
      }));
      personnels.options.splice(
        0,
        personnels.options.length,
        ...personnelsResult.data.map((item) => ({
          label: item.name,
          value: item.name,
        }))
      );
    }
  } catch (e) {
    console.error("Failed to load personnels", e);
  }
};

const filterSearch = (val, update, abort, type) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    switch (type) {
      case "personnel":
        personnels.options = personnels.dump.filter(
          (v) => v.label.toLocaleLowerCase().indexOf(needle) > -1
        );
        break;
      case "accident-type":
        accidentTypes.options = accidentTypes.dump.filter(
          (v) => v.label.toLocaleLowerCase().indexOf(needle) > -1
        );
        break;
    }
  });
};

onMounted(async () => {
  await getDetails();
});
</script>

<template>
  <div class="q-pa-md">
    <div class="text-body2 text-grey q-ma-sm">{{ title }}</div>
    <div class="row q-gutter-sm items-center q-mb-md">
      <template v-if="is_contractor">
        <q-btn
          push
          icon="face_5"
          @click="is_contractor = false"
          class="col-1"
          :title="'Add Personnel'"
        />
        <q-input
          v-model="temp_data.personnel"
          label="Personnel Involved"
          outlined
          class="col"
        />
      </template>
      <template v-else>
        <q-btn
          push
          icon="person_search"
          @click="is_contractor = true"
          class="col-1"
          :title="'Add Contractor'"
        />
        <q-select
          use-input
          v-model="temp_data.personnel"
          :options="personnels.options"
          @filter="
            (val, update, abort) =>
              filterSearch(val, update, abort, 'personnel')
          "
          label="Personnel Involved"
          emit-value
          map-options
          outlined
          class="col"
          clearable
        />
      </template>

      <q-select
        use-input
        v-model="temp_data.accident_type"
        :options="accidentTypes.options"
        @filter="
          (val, update, abort) =>
            filterSearch(val, update, abort, 'accident-type')
        "
        label="Injury / Illness Type"
        emit-value
        map-options
        class="col-md col-sm-12"
        outlined
      />
      <q-btn
        label="Add"
        color="primary"
        @click="handleAddEntry"
        :disable="!temp_data.personnel || !temp_data.accident_type"
        class="col-md-2 col-sm-12 q-pa-md"
      />
    </div>
    <q-table
      :rows="data.involvedEmployees"
      :columns="[
        {
          name: 'personnel',
          label: 'Personnel',
          field: (row) => row.name ?? row.personnel,
          align: 'left',
        },
        {
          name: 'reportable_illness',
          label: 'Accident/Illness',
          field: 'reportable_illness',
          align: 'left',
        },
        {
          name: 'description',
          label: 'Description',
          field: (row) => accidentTypes.dump.find(t => t.value == row.reportable_illness)?.label ?? row.description ?? '',
          align: 'left',
        },
        { name: 'action', label: ' ', field: 'action', align: 'left' },
      ]"
      row-key="empid"
      flat
      :rows-per-page="999"
      class="q-mb-xl"
      no-data-label="Please add personnel involved"
      hide-pagination
    >
      <template v-slot:header="props">
        <q-tr :props="props">
          <q-th auto-width />
          <q-th v-for="col in props.cols" :key="col.name" :props="props">
            {{ col.label }}
          </q-th>
        </q-tr>
      </template>

      <template v-slot:body="props">
        <q-tr :props="props">
          <q-td auto-width>
            <q-btn
              size="sm"
              color="accent"
              round
              dense
              @click="props.expand = !props.expand"
              :icon="props.expand ? 'remove' : 'add'"
            />
          </q-td>
          <q-td v-for="col in props.cols" :key="col.name" :props="props">
            <template v-if="col.name === 'action'">
              <q-btn
                icon="close"
                color="black"
                flat
                round
                dense
                @click="handleRemoveEntry(props.rowIndex)"
                title="Remove"
              />
            </template>
            <template v-else>
              {{ props.row[col.field] }}
            </template>
          </q-td>
        </q-tr>
        <q-tr v-show="props.expand" :props="props">
          <q-td colspan="100%">
            <div class="text-left">
              <q-form class="q-gutter-md">
                <p class="text-caption text-bold q-mt-lg">Personal Details</p>
                <div class="row q-gutter-sm">
                  <q-input
                    v-model="props.row.name"
                    label="Name"
                    outlined
                    class="col"
                  />
                  <q-input
                    v-model="props.row.address"
                    label="Address"
                    outlined
                    class="col"
                  />
                </div>
                <div class="row q-gutter-sm">
                  <q-input
                    v-model="props.row.age"
                    label="Age"
                    type="number"
                    outlined
                    class="col"
                  />
                  <q-input
                    v-model="props.row.sex"
                    label="Sex"
                    outlined
                    class="col"
                  />
                  <q-input
                    v-model="props.row.civil_status"
                    label="Civil Status"
                    outlined
                    class="col"
                  />
                  <q-input
                    v-model="props.row.occupation"
                    label="Occupation"
                    outlined
                    class="col"
                  />
                  <q-input
                    v-model="props.row.employment_status"
                    label="Employee Status"
                    outlined
                    class="col"
                  />
                  <q-input
                    v-model="props.row.length_of_service"
                    label="Length of Service"
                    outlined
                    class="col"
                  />
                </div>
                <div class="row q-gutter-sm">
                  <q-input
                    v-model="props.row.hours_worked_per_day"
                    label="Hours Worked Per Day"
                    type="number"
                    outlined
                    class="col"
                  />
                  <q-input
                    v-model="props.row.dependents"
                    label="Dependents"
                    outlined
                    class="col"
                  />
                  <q-input
                    v-model="props.row.hours_worked_per_week"
                    label="Hours Worked Per Week"
                    type="number"
                    outlined
                    class="col"
                  />
                </div>
                <div class="row q-gutter-sm">
                  <q-input
                    v-model="props.row.avg_weekly_wage"
                    label="Average Weekly Wage"
                    type="number"
                    outlined
                    class="col"
                  />
                  <q-input
                    v-model="props.row.years_of_experience"
                    label="Years of Experience"
                    type="number"
                    outlined
                    class="col"
                  />
                </div>
                <div class="row q-gutter-sm">
                  <q-select
                    v-model="props.row.reportable_illness"
                    :options="accidentTypes.options"
                    label="Accident/Illness"
                    emit-value
                    map-options
                    readonly
                    outlined
                    class="col"
                  />

                  <q-input
                    v-model="props.row.date_of_illness"
                    label="Date of (Accident/Illness)"
                    type="date"
                    outlined
                    class="col"
                  />
                  <q-input
                    v-model="props.row.date_returned_to_work_due_to_illness"
                    label="Date Returned to Work (Accident/Illness)"
                    type="date"
                    outlined
                    class="col"
                  />
                </div>
                <div class="row q-gutter-sm">
                  <q-input
                    v-model="props.row.days_lost_due_to_illness"
                    label="Days Lost Due to Illness"
                    type="number"
                    outlined
                    class="col"
                  />
                  <q-input
                    v-model="props.row.days_charged_due_to_illness"
                    label="Days Charged Due to Illness"
                    type="number"
                    outlined
                    class="col"
                  />
                </div>
                <div class="row q-gutter-sm">
                  <q-input
                    v-model="props.row.extent_of_disability"
                    label="Extent of Disability"
                    outlined
                    class="col"
                  />
                  <q-input
                    v-model="props.row.nature_of_injury"
                    label="Nature of Injury"
                    outlined
                    class="col"
                  />
                  <q-input
                    v-model="props.row.part_of_body_affected"
                    label="Part of Body Affected"
                    outlined
                    class="col"
                  />
                </div>
                <div class="row q-gutter-sm">
                  <q-input
                    v-model="props.row.date_of_accident"
                    label="Date of Accident"
                    type="date"
                    outlined
                    class="col"
                  />
                  <q-input
                    v-model="props.row.date_returned_to_work_due_to_disability"
                    label="Date Returned to Work (Disability)"
                    type="date"
                    outlined
                    class="col"
                  />
                </div>
                <div class="row q-gutter-sm">
                  <q-input
                    v-model="props.row.days_lost_due_to_disability"
                    label="Days Lost Due to Disability"
                    type="number"
                    outlined
                    class="col"
                  />
                  <q-input
                    v-model="props.row.days_charged_due_to_disability"
                    label="Days Charged Due to Disability"
                    type="number"
                    outlined
                    class="col"
                  />
                </div>
              </q-form>
            </div>
          </q-td>
        </q-tr>
      </template>

      <!-- no records -->
      <template v-slot:no-data="{ message }">
        <div class="full-width row flex-center text-black q-gutter-sm">
          <span> {{ message }} </span>
        </div>
      </template>
    </q-table>
  </div>
</template>
