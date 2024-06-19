<script setup>
import { toRefs } from "vue";
import placeholder from "src/assets/placeholder.png";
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
          <q-chip rounded class="bg-white text-green text-h6">
            <q-avatar>
              <img :src="data?.image ? data.image : placeholder" />
            </q-avatar>
            <b> Irog, Denmark Louie Obnamia</b>
          </q-chip>
          <br />
          <q-chip
            class="text-weight-bolder q-px-sm"
            color="blue"
            text-color="white"
            style="font-size: small"
          >
            Fullstack Developer
          </q-chip>
        </div>

        <!-- jd -->
        <div class="col-12 q-mt-md text-left">
          <div
            v-for="(data, index) in dialog.data"
            :key="index"
            class="q-pa-sm"
          >
            <q-badge class="q-px-sm text-body2" color="green">
              {{ index + 1 }}
            </q-badge>
            <span class="q-mx-sm text-body2">{{ data.attribute }}</span>
          </div>
        </div>
      </div>
    </CardContainer>
  </q-dialog>
</template>
