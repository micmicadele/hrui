import { reactive } from "vue";

const createInitialState = () => ({
  show: false,
  action: null,
  icon: "archive",
  title: "",
  data: {
    start_date: "",
    end_date: "",
  },
  state: false,
});

export const useDateRangeDialog = () => {
  const dateDialog = reactive(createInitialState());

  const openDateRangeDialog = ({ action, title }) => {
    dateDialog.show = true;
    dateDialog.action = action;
    dateDialog.title = title;
  };

  const hasDateRange = () =>
    Boolean(dateDialog.data.start_date && dateDialog.data.end_date);

  const resetDateRangeDialog = () => {
    dateDialog.show = false;
    dateDialog.action = null;
    dateDialog.title = "";
    dateDialog.data.start_date = "";
    dateDialog.data.end_date = "";
    dateDialog.state = false;
  };

  return {
    dateDialog,
    hasDateRange,
    openDateRangeDialog,
    resetDateRangeDialog,
  };
};
