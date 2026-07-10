<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { dependents_column } from "../../constants/columns";
import { ref, toRefs, reactive } from "vue";
import { makeid } from "src/hooks/utilities";
import { useQuasar } from "quasar";

const props = defineProps({
  data: Object,
});

const { data } = toRefs(props);

const $q = useQuasar();
const row_no = ref("");

const dialog = reactive({
  show: false,
  action: null,
  icon: "delete",
  title: "Are you sure you want to remove this dependent?",
  label: "delete",
});

const addRow = () => {
  let allFieldsFilled = true;

  data.value.Dependents.forEach((dependents) => {
    if (
      dependents.DepName == "" ||
      dependents.DepRelation == "" ||
      dependents.DepDOB == ""
    ) {
      $q.notify({
        type: "negative",
        message: `Please fill in all required fields.`,
      });
      allFieldsFilled = false;
      return;
    }
  });

  if (allFieldsFilled) {
    data.value.Dependents.push({
      no: makeid(4),
      DepName: "",
      DepRelation: "",
      DepDOB: "",
      remarks: "",
    });
  }
};

const removeRow = async () => {
  data.value.Dependents = await data.value.Dependents.filter((obj) => {
    return obj.no !== row_no.value;
  });
};

const showDialog = (no) => {
  row_no.value = no;
  dialog.action = removeRow;
  dialog.show = true;
};
</script>
<template>
  <CardContainer>
    <div class="row items-center">
      <p class="text-subtitle2">Family Dependents</p>
      <q-table
        class="col-12"
        flat
        :rows="data.Dependents"
        :columns="dependents_column"
        row-key="no"
        :rows-per-page-options="[0]"
        no-data-label="No Dependents."
      >
        <template v-slot:top>
          <q-btn
            dense
            flat
            icon="add"
            label="New"
            color="primary"
            @click="addRow"
          />
        </template>

        <template v-slot:body-cell-DepName="props">
          <q-td>
            <q-input
              dense
              outlined
              class="q-pa-xs"
              label="Name"
              v-model="props.row.DepName"
            />
          </q-td>
        </template>

        <template v-slot:body-cell-DepRelation="props">
          <q-td>
            <q-input
              dense
              outlined
              class="q-pa-xs"
              label="Relationship"
              v-model="props.row.DepRelation"
            />
          </q-td>
        </template>

        <template v-slot:body-cell-DepDOB="props">
          <q-td>
            <q-input
              dense
              outlined
              class="q-pa-xs"
              label="Date of Birth"
              v-model="props.row.DepDOB"
              mask="date"
            >
              <template v-slot:append>
                <q-icon name="event" class="cursor-pointer">
                  <q-popup-proxy
                    cover
                    transition-show="scale"
                    transition-hide="scale"
                  >
                    <q-date v-model="props.row.DepDOB" mask="YYYY-MM-DD">
                      <div class="row items-center justify-end">
                        <q-btn
                          v-close-popup
                          label="Close"
                          color="primary"
                          flat
                        />
                      </div>
                    </q-date>
                  </q-popup-proxy>
                </q-icon> </template
            ></q-input>
          </q-td>
        </template>

        <template v-slot:body-cell-remarks="props">
          <q-td>
            <q-input
              dense
              outlined
              class="q-pa-xs"
              label="Remarks"
              v-model="props.row.remarks"
            />
          </q-td>
        </template>

        <template v-slot:body-cell-action="props">
          <q-td>
            <q-btn
              dense
              round
              flat
              icon="delete"
              align="center"
              @click="showDialog(props.row.no)"
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                Remove
              </q-tooltip>
            </q-btn>
          </q-td>
        </template>
      </q-table>
    </div>
  </CardContainer>

  <FormDialog :dialog="dialog" />
</template>
