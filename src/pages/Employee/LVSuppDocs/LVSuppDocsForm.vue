<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import EmployeeSelector from "src/components/Selectors/EmployeeSelector.vue";
import { useSupportingDocsStore } from "src/stores/Employee/LeaveSupportingDocs/supporting-docs-store.js";
import { document_columns } from "./constants/columns.js";
import { toRefs, reactive, onMounted } from "vue";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);
const supportingDocsStore = useSupportingDocsStore();

const util = reactive({
  documents: [],
  form: {
    DocNo: "",
  },
});

const getDetails = async () => {
  const response = await supportingDocsStore.fetchDocTypes();

  util.documents = response?.data ?? [];

  return;
};

const manipulateEntry = (params, type) => {
  if (!params) {
    return;
  }

  const index = data.value.data.findIndex((item) => item.DocNo == params);

  if (type === "remove") {
    if (index !== -1) {
      data.value.data.splice(index, 1);
    }

    util.form.DocNo = "";
    return;
  }

  if (index !== -1) {
    util.form.DocNo = "";
    return;
  }

  const docDetails = util.documents.find((item) => item.DocNo == params);

  data.value.data.push({
    DocNo: docDetails?.DocNo,
    DocName: docDetails?.DocName ?? "Not Defined",
    attachment: "",
  });

  util.form.DocNo = "";
};
const selectAttachment = (event, row) => {
  const file = event.target.files[0];

  if (!file) return;

  const allowedTypes = ["image/png", "image/jpeg", "application/pdf"];

  if (!allowedTypes.includes(file.type)) {
    $q.notify({
      type: "negative",
      message: "Only PNG, JPEG, and PDF files are allowed.",
    });

    event.target.value = "";
    return;
  }

  // Store actual file for later upload
  row.attachment = file;

  // Determine attachment type
  if (file.type === "application/pdf") {
    row.attachmentType = "pdf";
    row.previewURL = null;
  } else {
    row.attachmentType = "image";

    // Preview image
    row.previewURL = URL.createObjectURL(file);
  }

  row.hasNewAttachment = true;

  // Reset input
  event.target.value = "";
};

//hello poooo
const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};

onMounted(() => {
  getDetails();
});
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Filing Information</p>
      <div class="row">
        <EmployeeSelector
          :data="data"
          :css="'col-xs-12 col-md-3'"
          :customLabel="'Employee'"
          :model="'EmpId'"
        />
        <q-select
          outlined
          class="col-xs-12 col-md-3 q-pa-md"
          :options="[
            { type: 'Sick Leave', value: 'SL' },
            { type: 'Bereavement Leave', value: 'BL' },
            { type: 'Paternity Leave', value: 'PL' },
            { type: 'Maternity Leave', value: 'ML' },
            { type: 'Magna Carta Leave', value: 'MCL' },
          ]"
          label="Leave Type"
          v-model="data.LvType"
          option-label="type"
          option-value="value"
          emit-value
          map-options
        />
        <q-select
          outlined
          class="col-xs-12 col-md-3 q-pa-md"
          :options="util.documents"
          label="Document Type"
          v-model="util.form.DocNo"
          option-label="DocName"
          option-value="DocNo"
          emit-value
          map-options
        >
          <template v-slot:prepend>
            <q-btn
              dense
              icon="add"
              color="primary"
              @click="manipulateEntry(util.form.DocNo, 'add')"
            />
          </template>
        </q-select>
        <q-input
          readonly
          outlined
          class="col-xs-12 col-md-3 q-pa-md"
          label="Filing Period"
          v-model="data.FilingPeriod"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.FilingPeriod" mask="YYYY-MM-DD">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>

        <q-input
          type="textarea"
          outlined
          class="col-12 q-pa-md"
          label="Remarks"
          v-model="data.Remarks"
        />
      </div>

      <q-table
        class="q-pa-md q-mb-md"
        :rows="data.data"
        title="Documents"
        :columns="document_columns"
        row-key="DocNo"
        :rows-per-page-options="[0]"
        no-data-label="Add a document"
      >
        <template v-slot:body-cell-attachment="props">
          <q-td :props="props">
            <input
              :id="`uploadEmpAttachment-${props.row.DocNo}-${data.EmpId}`"
              type="file"
              accept="image/png, image/jpeg, application/pdf"
              @change="selectAttachment($event, props.row)"
              style="display: none"
            />

            <label
              :for="`uploadEmpAttachment-${props.row.DocNo}-${data.EmpId}`"
              title="Click to upload attachment"
              style="cursor: pointer"
            >
              <!-- Image -->
              <q-img
                v-if="props.row.attachmentType === 'image'"
                :src="props.row.previewURL || props.row.imgURL"
                spinner-color="white"
                style="border-radius: 200px; width: 80px; height: 80px"
              />

              <!-- PDF -->
              <div
                v-else-if="props.row.attachmentType === 'pdf'"
                class="column items-center"
              >
                <q-icon name="picture_as_pdf" color="negative" size="50px" />

                <div class="text-caption">
                  {{ props.row.attachment?.name }}
                </div>
              </div>

              <!-- No attachment -->
              <q-icon v-else name="attach_file" size="40px" color="grey" />
            </label>
          </q-td>
        </template>

        <template v-slot:body-cell-action="props">
          <q-td>
            <q-btn
              dense
              round
              flat
              icon="remove"
              color="red"
              align="center"
              @click="manipulateEntry(props.row.DocNo, 'remove')"
            >
            </q-btn>
          </q-td>
        </template>
      </q-table>

      <div align="right">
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
