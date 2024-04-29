export const truncateData = (content, limiter) => {
  if (content.length > limiter) {
    const truncatedContent = content.slice(0, limiter);
    return truncatedContent + "...";
  }
  return content;
};
