<script setup>
import { toRefs } from "vue";
import CardContainer from "../CardContainer.vue";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent>
    <q-card>
      <q-card-section class="items-center">
        <q-avatar :icon="'info'" color="primary" text-color="white" />
        <span class="q-ml-sm">{{ dialog.title }}</span>
        <div class="row q-pa-md">
          <CardContainer>
            <q-item class="col-12 q-pa-md" v-ripple>
              <q-item-section side>
                <q-avatar rounded size="48px">
                  <img :src="dialog.data.src" />
                </q-avatar>
              </q-item-section>
              <q-item-section>
                <q-item-label>{{ dialog.data.Name }}</q-item-label>
                <q-item-label
                  caption
                  style="font-weight: bold; font-size: medium"
                  >{{ dialog.data.totalLeave }} Day{{
                    dialog.data.totalLeave <= 1 ? "" : "s"
                  }}</q-item-label
                >
              </q-item-section>
            </q-item>
            <q-chip
              color="white"
              class="col-xs-12 col-md-6 q-pa-md"
              square
              icon="event"
              >{{ dialog.data.leaveFrom }}</q-chip
            >
            <q-chip
              color="white"
              class="col-xs-12 col-md-6 q-pa-md"
              square
              icon="event"
              >{{ dialog.data.leaveTo }}</q-chip
            >
          </CardContainer>
        </div>
      </q-card-section>

      <q-card-actions align="right">
        <q-btn
          dense
          flat
          label="Close"
          color="black"
          v-close-popup
          @click="() => (dialog.show = !dialog.show)"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>
