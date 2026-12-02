export const cleanResponsibilityText = (value) =>
  String(value || "")
    .normalize("NFKD")
    .trim()
    .replace(/[\u2010-\u2015]/g, "-")
    .replace(/\s+/g, " ")
    .toLowerCase();

export const dedupeResponsibilities = (
  responsibilities = [],
  {
    getParentText,
    getChildText,
    getChildren = (responsibility) => responsibility?.children || [],
    setChildren = (responsibility, children) => ({
      ...responsibility,
      children,
    }),
    setParentText = (responsibility) => responsibility,
  } = {}
) => {
  const seenParents = new Set();

  return responsibilities
    .map((responsibility) => {
      const text = String(getParentText?.(responsibility) || "").trim();
      const parentKey = cleanResponsibilityText(text);

      if (!parentKey || seenParents.has(parentKey)) {
        return null;
      }

      seenParents.add(parentKey);

      const seenChildren = new Set([parentKey]);
      const children = (getChildren(responsibility) || []).filter((child) => {
        const childKey = cleanResponsibilityText(getChildText?.(child));

        if (!childKey || seenChildren.has(childKey)) {
          return false;
        }

        seenChildren.add(childKey);
        return true;
      });

      return setChildren(setParentText(responsibility, text), children);
    })
    .filter(Boolean);
};
