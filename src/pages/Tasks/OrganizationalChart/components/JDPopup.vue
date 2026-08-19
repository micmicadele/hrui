<script setup>
import { watch, toRefs, ref } from "vue";
import placeholder from "src/assets/placeholder.png";
import CardContainer from "src/components/CardContainer.vue";
import { getImage } from "src/hooks/utilities";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);
const imgURL = ref(placeholder);

const levels = {
  1: "Executive",
  2: "Manager",
  3: "Supervisor",
  4: "Rank & File",
  4.1: "Consultant",
};

watch(
  () => dialog.value.EmpID,
  async (newVal, oldVal) => {
    imgURL.value = placeholder;

    await getImage(dialog.value.EmpID)
      .then((url) => {
        imgURL.value = url;

        return;
      })
      .catch((error) => {
        imgURL.value = placeholder;
        return;
      });
  }
);
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show">
    <CardContainer class="q-pa-md">
      <div class="row">
        <div class="col-12 text-center text-h5">
          <q-chip rounded class="bg-white text-green text-h6">
            <q-avatar>
              <img :src="imgURL" />
            </q-avatar>
            <b> {{ dialog.data.name }} </b>
          </q-chip>
          <br />
          <q-chip
            class="text-weight-bolder q-px-sm"
            color="blue"
            text-color="white"
            style="font-size: small"
          >
            {{ dialog.data.position }} &nbsp;<span class="text-black"
              >({{ dialog.data.job_classification }})</span
            >
          </q-chip>
          <br />
          <q-chip
            class="text-weight-bolder q-px-sm"
            color="orange"
            text-color="white"
            style="font-size: x-small"
          >
            {{ dialog.data.levelid ? levels[dialog.data.levelid] : "" }}
          </q-chip>
        </div>

        <!-- jd -->
        <div class="col-12 q-mt-md text-left">
          <ul>
            <li
              v-for="(data, index) in dialog.data.jd"
              :key="index"
              class="q-pa-sm"
            >
              {{ data.attribute }}
            </li>
          </ul>
        </div>
      </div>
    </CardContainer>
  </q-dialog>
</template>
