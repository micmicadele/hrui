<script setup>
import CardContainer from "../CardContainer.vue";
import { toRefs, onMounted, ref } from "vue";
import EntryInterviewLogo from "src/assets/entry_interview.png";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);

const groupOptions = [
  {
    label: "Zoom",
    value: 1,
  },
  {
    label: "Face to Face",
    value: 2,
  },
];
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
          <span class="q-ml-sm">{{ dialog.title }}</span>
        </div>
      </q-card-section>
      <div class="row">
        <div class="col-12 text-center q-pa-lg">
          <q-option-group
            v-model="dialog.data.interview_type"
            :options="groupOptions"
            color="indigo-14"
            inline
          />
        </div>
        <q-input
          v-if="dialog.data.interview_type == 1"
          outlined
          class="col-12 q-py-md q-px-md q-pb-md"
          label="Zoom Link"
          v-model="dialog.data.zoom_link"
        />
        <q-input
          outlined
          class="col-12 q-py-md q-px-md q-pb-md"
          v-model="dialog.data.interview_date_time"
        >
          <template v-slot:prepend>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date
                  v-model="dialog.data.interview_date_time"
                  mask="YYYY-MM-DD HH:mm"
                >
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>

          <template v-slot:append>
            <q-icon name="access_time" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-time
                  v-model="dialog.data.interview_date_time"
                  mask="YYYY-MM-DD HH:mm"
                >
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-time>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
        <q-card-actions class="col-12" align="right">
          <q-btn
            dense
            flat
            label="Cancel"
            color="red"
            v-close-popup
            @click="() => (dialog.show = !dialog.show)"
          />
          <q-btn
            dense
            flat
            label="Save"
            color="indigo-14"
            @click="dialog.action"
            v-close-popup
          />
        </q-card-actions>
      </div>
    </CardContainer>
  </q-dialog>
</template>
