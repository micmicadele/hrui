<script setup>
import { watch, toRefs, ref } from "vue";
import CardContainer from "src/components/CardContainer.vue";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show">
    <CardContainer class="q-pa-md">
      <div class="row">
        <div class="col-12 text-center text-h5">
          <q-chip
            class="text-weight-bolder q-px-sm"
            color="blue"
            text-color="white"
            style="font-size: small"
          >
            {{ dialog.data?.position?.Positn }}
            &nbsp;
            <span class="text-black">
              ({{
                dialog.data?.position?.job_classification
                  ? dialog.data?.position?.job_classification
                  : "Job class was not defined"
              }})
            </span>
          </q-chip>
        </div>

        <!-- jd -->
        <div class="col-12 q-mt-md text-left">
          <ul v-if="dialog?.data?.jd?.length > 0">
            <li
              v-for="(data, index) in dialog.data?.jd"
              :key="index"
              class="q-pa-sm"
            >
              <span
                style="font-style: italic; font-weight: bold; font-size: 15px"
              >
                {{ data.desc }}
              </span>
              <ul class="q-ml-sm">
                <li
                  v-for="(sub, subIndex) in data?.subDescription"
                  :key="subIndex"
                >
                  <span style="font-size: 13px">
                    {{ sub.desc }}
                  </span>
                </li>
              </ul>
            </li>
          </ul>

          <div v-else class="col-12 text-center text-h6 q-mt-md">
            <q-icon name="warning" color="red" size="2em" />
            <div class="q-mt-sm">
              <span class="text-h6 text-weight-bolder">
                No Job Description Found
              </span>
            </div>
          </div>
        </div>
      </div>
    </CardContainer>
  </q-dialog>
</template>
