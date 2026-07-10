<script setup>
import TableSearchToolbar from "src/components/tables/TableSearchToolbar.vue";

defineProps({
  filter: {
    type: String,
    default: "",
  },
  isHr: {
    type: [Number, String],
    default: 0,
  },
  tab: {
    type: String,
    default: "Active",
  },
});

defineEmits([
  "new",
  "open-extract",
  "update:filter",
  "update:tab",
  "upload-awards",
  "upload-class",
  "upload-records",
]);
</script>

<template>
  <TableSearchToolbar
    :model-value="filter"
    appearance="outlined"
    @update:model-value="$emit('update:filter', $event)"
  >
    <template v-slot:actions>
      <q-btn-group push>
        <q-btn
          v-if="isHr == 1"
          dense
          icon="archive"
          label="Extract Info"
          color="green"
          class="q-px-md"
          @click="$emit('open-extract')"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Extract Employee Information
          </q-tooltip>
        </q-btn>
        <q-btn-dropdown
          v-if="isHr == 1"
          split
          color="primary"
          push
          no-caps
          icon="add"
          label="New Employee"
          @click="$emit('new')"
        >
          <q-list>
            <q-item clickable v-close-popup @click="$emit('upload-records')">
              <q-item-section avatar>
                <q-avatar
                  icon="upload_file"
                  color="primary"
                  text-color="white"
                />
              </q-item-section>
              <q-item-section>
                <q-item-label>Employee Records </q-item-label>
                <q-item-label caption>Upload Excel</q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-icon name="info" color="green" />
              </q-item-section>
            </q-item>

            <q-item clickable v-close-popup @click="$emit('upload-awards')">
              <q-item-section avatar>
                <q-avatar
                  icon="upload_file"
                  color="primary"
                  text-color="white"
                />
              </q-item-section>
              <q-item-section>
                <q-item-label>Employee Awards and Recognitions </q-item-label>
                <q-item-label caption>Upload Excel</q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-icon name="info" color="green" />
              </q-item-section>
            </q-item>

            <q-item clickable v-close-popup @click="$emit('upload-class')">
              <q-item-section avatar>
                <q-avatar
                  icon="upload_file"
                  color="primary"
                  text-color="white"
                />
              </q-item-section>
              <q-item-section>
                <q-item-label>Employee Class </q-item-label>
                <q-item-label caption>Upload Excel</q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-icon name="info" color="green" />
              </q-item-section>
            </q-item>
          </q-list>
        </q-btn-dropdown>
      </q-btn-group>

      <q-space />
      <q-tabs
        :model-value="tab"
        narrow-indicator
        dense
        align="justify"
        class="text-secondary"
        @update:model-value="$emit('update:tab', $event)"
      >
        <q-tab :ripple="{ color: 'primary' }" name="Active" label="Active" />
        <q-tab
          :ripple="{ color: 'primary' }"
          name="Inactive"
          label="Inactive"
        />
      </q-tabs>
      <q-space />
    </template>
  </TableSearchToolbar>
</template>
