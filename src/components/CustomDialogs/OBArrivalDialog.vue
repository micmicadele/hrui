<script setup>
import { useUtilityStore } from "src/stores/Utilities/utility-store";
import CardContainer from "../CardContainer.vue";
import { reactive, ref, toRefs, watch } from "vue";
import LoadingComponent from "../LoadingComponent.vue";
import { date, useQuasar } from "quasar";
import { makeDateTimeReadable } from "src/hooks/dateTimeFormatter";
import moment from "moment";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);
const dateTimePopUp = ref(false);

const closePopup = () => {
  dialog.value.data = {};
  dialog.value.show = !dialog.value.show;
};

const minMaxDate = (date) => {
  let min = moment(dialog.value.data.first_date).format("YYYY/MM/DD HH:mm");

  let max = moment(dialog.value.data.first_date)
    .add("days", dialog.value.data.ActNoDays)
    .format("YYYY/MM/DD HH:mm");

  return date >= min && date <= max;
};
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent>
    <CardContainer>
      <div class="row">
        <q-card-section class="col-12 row">
          <div class="col-12">
            <q-avatar :icon="dialog.icon" text-color="black" />
            <span class="q-ml-sm">{{ dialog.title }}</span>

            <p class="q-ml-sm">* Please complete the form.</p>
          </div>

          <table class="col-12">
            <tr>
              <th>Departure Date</th>
              <th>Particulars</th>
            </tr>
            <tr>
              <td>{{ makeDateTimeReadable(dialog.data.first_date) }}</td>
              <td>{{ dialog.data.particulars }}</td>
            </tr>
          </table>
        </q-card-section>

        <div class="col-12 text-center q-px-md">
          <!-- no of days -->
          <q-input
            outlined
            label="Actual No. of Days"
            type="number"
            step="any"
            class="q-px-md q-pb-md"
            v-model="dialog.data.ActNoDays"
          />
          <q-input
            outlined
            label="Arrival Date and Time"
            readonly
            :onclick="
              () => {
                dateTimePopUp = !dateTimePopUp;
              }
            "
            class="q-px-md q-pb-md"
            v-model="dialog.data.ArvDate"
          >
            <template v-slot:prepend>
              <q-icon name="event" class="cursor-pointer">
                <q-popup-proxy
                  v-model="dateTimePopUp"
                  cover
                  transition-show="scale"
                  transition-hide="scale"
                >
                  <div class="row items-center justify-end q-pa-sm">
                    <q-btn
                      v-on:click="
                        () => {
                          dateTimePopUp = !dateTimePopUp;
                        }
                      "
                      color="primary"
                      icon="cancel"
                      flat
                    />
                  </div>
                  <div class="row items-center q-gutter-sm q-pa-sm">
                    <!-- Date Picker -->
                    <q-date
                      v-model="dialog.data.ArvDate"
                      mask="YYYY/MM/DD
                    HH:mm"
                      :default-year-month="
                        moment(dialog.data.first_date).format('YYYY/MM')
                      "
                      :options="(date) => minMaxDate(date)"
                    />

                    <!-- Time Picker -->
                    <q-time
                      v-model="dialog.data.ArvDate"
                      :default-year-month="
                        moment(dialog.data.first_date).format('YYYY/MM')
                      "
                      mask="YYYY/MM/DD HH:mm"
                    />
                  </div>
                </q-popup-proxy>
              </q-icon>
            </template>
          </q-input>

          <q-input
            outlined
            label="Accomplishment"
            type="textarea"
            class="q-px-md q-pb-md"
            v-model="dialog.data.accomplishment"
          />
        </div>

        <div class="col-12 q-px-sm">
          <q-card-actions align="right">
            <q-btn
              dense
              flat
              label="Cancel"
              color="red"
              v-close-popup
              @click="closePopup"
            />
            <q-btn
              dense
              flat
              :label="dialog.label"
              color="primary"
              @click="dialog.action"
              v-close-popup
            ></q-btn>
          </q-card-actions>
        </div>
      </div>
    </CardContainer>
  </q-dialog>
</template>
