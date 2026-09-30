<script setup>
import { useQuasar } from "quasar";
import { toRefs, ref, reactive } from "vue";

import ContractualSelector from "src/components/Selectors/ContractualSelector.vue";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);
const $q = useQuasar();
const loading = ref(false);
const formData = reactive({
  date: "",
});

const manipulateEntry = (params, type) => {
  //check if existing entry
  let isExisting = dialog.value.formData.dates.find(
    (all) => all.menu_code == existing.code
  );
};
</script>

<template>
  <q-dialog v-model="dialog.show" persistent>
    <q-card style="width: 1100px; max-width: 80vw">
      <q-card-section class="row items-center">
        <q-avatar :icon="'print'" color="primary" text-color="white" />
        <span class="q-ml-sm">Filing of Overtime</span>
      </q-card-section>
      <q-card-section>
        <p>Details</p>
        <div class="q-ma-sm row w-full">
          <ContractualSelector
            readonly
            :data="dialog.formData"
            :css="'col-xs-12 col-md-6'"
            :customLabel="'Employee'"
          />
          <q-input
            outlined
            v-model="formData.date"
            label="Overtime Date"
            readonly
            class="q-pa-md col-xs-12 col-md-6"
          >
            <template v-slot:prepend>
              <q-icon name="event" class="cursor-pointer">
                <q-popup-proxy
                  cover
                  transition-show="scale"
                  transition-hide="scale"
                >
                  <q-date v-model="formData.date" mask="YYYY-MM-DD">
                    <div class="row items-center justify-end">
                      <q-btn v-close-popup label="Close" color="primary" flat />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-icon>
            </template>

            <template v-slot:append>
              <q-btn
                label="Add"
                icon="add"
                color="primary"
                @click="manipulateEntry({ date: formData.date }, 'add')"
              />
            </template>
          </q-input>
        </div>

        <div class="q-ma-sm row w-full">
          <!-- table for ot -->
        </div>
      </q-card-section>
      <q-card-actions align="right" class="q-pa-md">
        <q-btn label="Save" color="primary" @click="console.log('print')" />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>
