<script setup>
import { toRefs } from "vue";
import { useQuasar } from "quasar";
import CardContainer from "../CardContainer.vue";
import EntryInterviewLogo from "src/assets/entry_interview.png";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);

const $q = useQuasar();

const confirmAction = (type) => {
  if (dialog.value.email == "" || dialog.value.contact_number == "") {
    $q.notify({
      type: "negative",
      message: `Please indicate Email and Contact Number.`,
    });
    return;
  }

  dialog.value.action(type);
};
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent>
    <CardContainer>
      <q-card-section class="row items-center justify-center text-center">
        <div class="col">
          <div class="q-mx-auto">
            <q-img
              :src="EntryInterviewLogo"
              style="height: 100px; max-width: 310px"
              fit="scale-down"
            />
          </div>
        </div>
      </q-card-section>

      <div class="row">
        <div
          class="col-12 text-left"
          style="font-size: medium; word-wrap: break-word; text-align: justify"
        >
          <span class="q-pa-sm text-weight-bold">Hi {{ dialog.name }}!</span>
          <br />
          <br />
          <span class="q-pa-sm"
            ><span class="q-pl-md">As </span>part of your {{ dialog.message }}
            Kindly accomplish the form and we will set your face to face or Zoom
            interview soon.
          </span>
          <br /><br />
          <span class="q-pa-sm text-weight-bold">Thank you.</span>
        </div>

        <div
          class="col-12 q-pt-md q-pb-md text-left text-weight-bold"
          style="font-size: medium"
        >
          <span class="q-pa-sm"
            >Before starting the assessment, please provide your email and
            contact number, and then choose a language with which you are
            comfortable.</span
          >
          <br />
          <br />
          <span class="q-pa-sm"
            >Bago simulan ang pagsusuri, mangyaring magbigay ng inyong email at
            numero ng contact, at pagpili na rin ng wika na inyong
            kagustuhan.</span
          >
        </div>

        <q-input
          class="q-pa-sm col-12"
          v-model="dialog.email"
          placeholder="Email Address"
          outlined
          type="email"
          maxlength="255"
        />
        <q-input
          class="q-pa-sm col-12"
          v-model="dialog.contact_number"
          placeholder="Contact Number"
          outlined
          type="text"
        />
      </div>
      <q-card-actions class="q-pt-md justify-between">
        <q-btn
          dense
          flat
          label="Tagalog"
          color="primary"
          @click="confirmAction('TAGALOG')"
        />
        <q-btn
          dense
          flat
          label="English"
          color="primary"
          @click="confirmAction('ENGLISH')"
        />
      </q-card-actions>
    </CardContainer>
  </q-dialog>
</template>
