<script setup>
import { useQuasar } from "quasar";
import EmployeeSelectorAll from "src/components/Selectors/EmployeeSelectorAll.vue";
import { toRefs } from "vue";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);
const $q = useQuasar();

const validate = () => {
  const { Employee, date_from, date_to } = dialog.value.data || {};

  if (dialog.value.requireEmployee && !Employee) {
    return false;
  }

  return Boolean(date_from && date_to);
};

const confirmAction = () => {
  const is_valid = validate();

  if (!is_valid) {
    $q.notify({
      type: "negative",
      message: `Please complete the form!`,
    });
    return;
  }

  dialog.value.action();
};
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent>
    <q-card>
      <q-card-section class="row items-center">
        <span class="q-ml-sm">{{ dialog.title }}</span>
      </q-card-section>

      <q-card-section>
        <div class="row">
          <EmployeeSelectorAll
            :data="dialog.data"
            :css="'col-12'"
            :customLabel="dialog.employeeLabel || 'Employee'"
          />

          <q-input
            class="col-xs-12 col-md-6 q-pa-md"
            label="Date From"
            outlined
            v-model="dialog.data.date_from"
          >
            <template v-slot:append>
              <q-icon name="event" class="cursor-pointer">
                <q-popup-proxy
                  cover
                  transition-show="scale"
                  transition-hide="scale"
                >
                  <q-date v-model="dialog.data.date_from" mask="YYYY-MM-DD">
                    <div class="row items-center justify-end">
                      <q-btn v-close-popup label="Close" color="primary" flat />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-icon>
            </template>
          </q-input>

          <q-input
            class="col-xs-12 col-md-6 q-pa-md"
            label="Date To"
            outlined
            v-model="dialog.data.date_to"
          >
            <template v-slot:append>
              <q-icon name="event" class="cursor-pointer">
                <q-popup-proxy
                  cover
                  transition-show="scale"
                  transition-hide="scale"
                >
                  <q-date v-model="dialog.data.date_to" mask="YYYY-MM-DD">
                    <div class="row items-center justify-end">
                      <q-btn v-close-popup label="Close" color="primary" flat />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-icon>
            </template>
          </q-input>
        </div>
      </q-card-section>

      <q-card-actions align="right">
        <q-btn
          dense
          flat
          label="No"
          color="red"
          v-close-popup
          @click="() => (dialog.show = !dialog.show)"
        />
        <q-btn
          dense
          flat
          label="Yes"
          color="primary"
          @click="confirmAction"
          v-close-popup
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>
