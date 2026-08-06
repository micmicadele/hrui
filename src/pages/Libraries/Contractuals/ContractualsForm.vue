<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { toRefs } from "vue";
import InternshipForm from "./components/InternshipForm.vue";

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
      <p class="text-subtitle2">Personnel's Basic Information</p>
      <div align="left" class="q-gutter-md">
        <q-radio val="intern" v-model="data.type" label="Intern" />
        <q-radio val="sec" v-model="data.type" label="Sec" />
        <q-radio val="fav" v-model="data.type" label="Fav" />
      </div>
      <div class="row">
        <q-input
          outlined
          class="col-xs-12 col-md-3 q-py-md q-px-md"
          label="First Name"
          v-model="data.firstname"
          lazy-rules
          :rules="[
            (val) => (val && val.length > 0) || 'First Name is Required',
          ]"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-3 q-py-md q-px-md"
          label="Middle Name (Optional)"
          v-model="data.middlename"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-3 q-py-md q-px-md"
          label="Last Name"
          v-model="data.lastname"
          lazy-rules
          :rules="[(val) => (val && val.length > 0) || 'Last Name is Required']"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-3 q-py-md q-px-md"
          label="Suffix (Optional)"
          v-model="data.suffix"
        />
      </div>

      <p class="text-subtitle2">Contact Information</p>

      <div class="row">
        <q-input
          outlined
          class="col-xs-12 col-md-3 q-py-md q-px-md"
          label="Birth Date"
          readonly
          v-model="data.birthdate"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.birthdate" mask="YYYY-MM-DD">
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
          class="col-xs-12 col-md-3 q-py-md q-px-md"
          label="Contact Number"
          v-model="data.contactnumber"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-3 q-py-md q-px-md"
          label="Email"
          v-model="data.email"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-3 q-py-md q-px-md"
          label="Address"
          v-model="data.address"
        />
      </div>

      <InternshipForm v-if="data.type == 'intern'" :data="data" />

      <!-- save button -->
      <div align="right" class="q-pa-md">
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
