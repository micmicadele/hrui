import { reactive, onMounted, ref, toRefs } from "vue";
import { newFormatDate } from "src/hooks/dateTimeFormatter";
export const subColsDy = async (indexes) => {
  const refCols = ref([]);
  // indexes.forEach((colData) => {
  //   const columns = {
  //     name: colData,
  //     required: true,
  //     label: colData.replace("_", " "),
  //     align: "left",
  //     field: colData,
  //     format: (val) => `${val}`,
  //   };
  //   refCols.value.push(columns);
  // });
  for (let i = 0; i < indexes.length && i <= 3; i++) {
    // Perform an action for the first three elements
    if (i == 0) {
      const columns = {
        name: indexes[i],
        required: true,
        label: indexes[i].replace("_", " "),
        align: "left",
        field: indexes[i],
        format: (val) => `${newFormatDate(val)}`,
      };
      refCols.value.push(columns);
    }
    if (i > 0) {
      const columns = {
        name: indexes[i],
        required: true,
        label: indexes[i].replace("_", " "),
        align: "left",
        field: indexes[i],
        format: (val) => `${val}`,
      };
      refCols.value.push(columns);
    }
  }

  return refCols;
};
