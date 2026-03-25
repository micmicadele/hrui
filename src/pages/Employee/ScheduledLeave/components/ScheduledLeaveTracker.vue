<script setup>
import CardContainer from "src/components/CardContainer.vue";
import { makeDateReadable } from "src/hooks/dateTimeFormatter";
import { eventsFn } from "../constants/hooks";
import { computed } from "vue";

const props = defineProps({
  show: Boolean,
  date: String,
  splitterModel: Number,
  events: Array,
  imageUrls: Object,
});

const emit = defineEmits([
  "update:show",
  "update:date",
  "update:splitterModel",
  "view-details",
]);

const trackerOpen = computed({
  get: () => props.show,
  set: (value) => emit("update:show", value),
});

const selectedDate = computed({
  get: () => props.date,
  set: (value) => emit("update:date", value),
});

const splitter = computed({
  get: () => props.splitterModel,
  set: (value) => emit("update:splitterModel", value),
});

const viewDetails = (employee) => {
  emit("view-details", employee);
};
</script>

<template>
  <CardContainer>
    <div class="row">
      <div class="col-12 q-pa-md">
        <q-expansion-item
          v-model="trackerOpen"
          icon="flight"
          label="Scheduled Leave"
          caption="Leave Tracker: Keep an eye on who's out and when."
        >
          <q-card>
            <q-card-section>
              <q-splitter class="row" v-model="splitter">
                <template #before>
                  <div class="col-12 row q-pa-md">
                    <q-date
                      class="col-12 q-pa-sm"
                      v-model="selectedDate"
                      :events="(date) => eventsFn(events, date)"
                      event-color="red"
                    />
                  </div>
                </template>

                <template #after>
                  <q-tab-panels
                    class="col-xs-12 col-md-6"
                    v-model="selectedDate"
                    animated
                    transition-prev="jump-up"
                    transition-next="jump-up"
                  >
                    <q-tab-panel
                      v-for="(employeeGroup, index) in events"
                      :key="index"
                      class="col-xs-12"
                      :name="employeeGroup.date"
                    >
                      <div class="text-h4 q-mb-md">
                        <b style="font-size: x-large">
                          Employees with Scheduled Leave
                        </b>
                        <p
                          style="
                            font-size: medium;
                            font-style: italic;
                            font-weight: bold;
                            font-family: 'Courier New', Courier, monospace;
                          "
                        >
                          ({{ makeDateReadable(selectedDate) }})
                        </p>
                        <q-list bordered>
                          <q-item
                            v-for="(employee, employeeIndex) in employeeGroup.ee"
                            :key="employeeIndex"
                            clickable
                            v-ripple
                            @click="
                              viewDetails({
                                ...employee,
                                src: imageUrls[employee.EmpID],
                              })
                            "
                          >
                            <q-item-section avatar>
                              <q-avatar rounded>
                                <img :src="imageUrls[employee.EmpID]" />
                              </q-avatar>
                            </q-item-section>
                            <q-item-section
                              style="
                                font-size: small;
                                font-style: italic;
                                font-weight: bold;
                                font-family: 'Courier New', Courier, monospace;
                              "
                            >
                              {{ employee.Name }}
                            </q-item-section>
                          </q-item>
                        </q-list>
                      </div>
                    </q-tab-panel>
                  </q-tab-panels>
                </template>
              </q-splitter>
            </q-card-section>
          </q-card>
        </q-expansion-item>
      </div>
    </div>
  </CardContainer>
</template>
