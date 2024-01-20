export const getNumbersFromString = (string) => {
  var inputString = string;
  var numbers = inputString.replace(/\D/g, "");

  return parseFloat(numbers);
};
