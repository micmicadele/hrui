export const ParseCurrency = (num) => {
  if (
    typeof num === undefined ||
    num === NaN ||
    num === "" ||
    num === undefined ||
    typeof num === NaN
  )
    return `0.00`;

  const formatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "PHP",
  });

  return formatter.format(num);
};

export const fixDecimal = (number) => {
  const num = +number;

  if (
    typeof num === undefined ||
    num === NaN ||
    num === "" ||
    num === undefined ||
    typeof num === NaN
  ) {
    return `0.00`;
  } else {
    return num.toFixed(2);
  }
};
