export const toArray = (value) => (Array.isArray(value) ? value : []);

export const addRowNumbers = (items, key = "no") =>
  toArray(items).map((item, index) => ({
    [key]: index + 1,
    ...item,
  }));

export const mapItems = (items, mapper) => toArray(items).map(mapper);
