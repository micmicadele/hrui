import letterheadBackground from "src/assets/org-chart/letterhead-background.png";
import letterheadLogos from "src/assets/org-chart/letterhead-logos.png";

// Print a DOM copy so photos, card colors, connectors and collapsed branches
// match the generated chart without using the legacy report template.
export async function printChart(element, { title }) {
  const frame = document.createElement("iframe");
  frame.setAttribute("title", "Organizational chart print preview");
  frame.style.cssText =
    "position:fixed;left:-10000px;top:0;width:1056px;height:816px;border:0;";
  document.body.appendChild(frame);
  const printDocument = frame.contentDocument;
  const printWindow = frame.contentWindow;
  const cleanup = () => frame.remove();
  try {
    printDocument.title = title || "Organizational Chart";
    const base = printDocument.createElement("base");
    base.href = document.baseURI;
    printDocument.head.appendChild(base);
    const stylesReady = [
      ...document.querySelectorAll('style, link[rel="stylesheet"]'),
    ].map((source) => {
      const copy = source.cloneNode(true);
      const ready =
        copy.tagName === "LINK"
          ? new Promise((resolve, reject) => {
              copy.onload = resolve;
              copy.onerror = () =>
                reject(new Error("Unable to load chart print styles."));
            })
          : Promise.resolve();
      printDocument.head.appendChild(copy);
      return ready;
    });
    const style = printDocument.createElement("style");
    style.textContent = `
      @page { size: letter landscape; margin: 0; }
      html, body { margin: 0 !important; padding: 0 !important; background: white !important; overflow: visible !important; }
      * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
      .print-heading { text-align: center; font-family: Arial, sans-serif; flex-shrink: 0; }
      .print-heading h1 { font-size: 22px; line-height: 1.2; margin: 0; }
      .print-page { position: relative; width: 1056px; height: 815px; overflow: hidden; break-inside: avoid; }
      .letterhead-background { position: absolute; inset: 0; width: 100%; height: 100%; }
      .letterhead-logos { position: absolute; left: 28px; top: 12px; width: 1000px; height: 70px; object-fit: contain; }
      .chart-area { position: absolute; left: 8px; top: 84px; width: 1040px; height: 640px; display: flex; flex-direction: column; gap: 4px; }
      .chart-fit-area { position: relative; flex: 1; min-height: 0; }
      .print-content { position: absolute; padding: 4px; width: max-content; box-sizing: border-box; transform-origin: top left; }
      .person-menu, .collapse-button, .group-label { display: none !important; }
      .person-card { width: 260px !important; height: 168px !important; }
      .person-details { padding: 8px !important; gap: 6px !important; }
      .person-photo { font-size: 32px !important; }
      .person-copy { display: block !important; min-width: 0 !important; overflow: hidden !important; }
      .person-name, .person-position { max-width: 100% !important; overflow-wrap: anywhere !important; }
      .person-name { font-size: 22px !important; line-height: 1.15 !important; font-weight: 700 !important; }
      .person-position { font-size: 18px !important; line-height: 1.2 !important; font-weight: 500 !important; color: #16212a !important; }
      .person-classification { display: block !important; margin-top: 4px !important; font-size: 18px !important; line-height: 1.2 !important; font-weight: 700 !important; color: #16212a !important; }
      .tree-node { padding: calc(24px + var(--class-offset, 0px)) 8px 0 !important; }
      .tree-children { padding-top: 24px !important; }
      .tree-children::before { height: 24px !important; }
      .tree-node::before, .tree-node::after { height: calc(24px + var(--class-offset, 0px)) !important; }
      .group-stack > .tree-node { padding: 18px 0 0 28px !important; }
      .group-stack > .tree-node::before { height: auto !important; }
      .group-stack > .tree-node::after { top: 102px !important; height: 0 !important; width: calc(50% - 116px) !important; }
      .group-stack > .tree-node:last-child::before { height: 102px !important; }
      .chart-tree-roots { min-width: 0 !important; }
    `;
    printDocument.head.appendChild(style);
    const page = printDocument.createElement("div");
    page.className = "print-page";
    const background = printDocument.createElement("img");
    background.className = "letterhead-background";
    background.alt = "";
    background.src = letterheadBackground;
    const logos = printDocument.createElement("img");
    logos.className = "letterhead-logos";
    logos.alt = "Eternal Group";
    logos.src = letterheadLogos;
    const chartArea = printDocument.createElement("div");
    chartArea.className = "chart-area";
    page.append(background, logos, chartArea);
    printDocument.body.appendChild(page);
    const heading = printDocument.createElement("header");
    heading.className = "print-heading";
    const name = printDocument.createElement("h1");
    name.textContent = title || "Organizational Chart";
    heading.append(name);
    const content = printDocument.createElement("main");
    content.className = "print-content";
    const chart = element.cloneNode(true);
    chart.style.zoom = "1";
    content.appendChild(chart);
    const fitArea = printDocument.createElement("div");
    fitArea.className = "chart-fit-area";
    fitArea.appendChild(content);
    chartArea.append(heading, fitArea);
    const letterheadReady = [background, logos].map((img) =>
      img.decode().catch(() => {
        throw new Error(
          "Unable to load the org chart letterhead. Please try again."
        );
      })
    );
    const imagesReady = [...content.querySelectorAll("img")].map((img) =>
      img.complete
        ? Promise.resolve()
        : new Promise((resolve) => {
            img.onload = resolve;
            img.onerror = resolve;
          })
    );
    let timeout;
    try {
      await Promise.race([
        Promise.all([...stylesReady, ...imagesReady, ...letterheadReady]).then(
          () => printDocument.fonts.ready
        ),
        new Promise((_, reject) => {
          timeout = setTimeout(
            () =>
              reject(
                new Error("Print assets are still loading. Please try again.")
              ),
            20000
          );
        }),
      ]);
    } finally {
      clearTimeout(timeout);
    }
    // Fit the chart itself to the full safe letterhead area. Keep the title
    // at a readable fixed size and do not cap enlargement of smaller charts.
    const width = content.scrollWidth;
    const height = content.scrollHeight;
    const scale = Math.min(
      fitArea.clientWidth / width,
      fitArea.clientHeight / height
    );
    content.style.transform = `scale(${scale})`;
    content.style.left = `${(fitArea.clientWidth - width * scale) / 2}px`;
    content.style.top = `${(fitArea.clientHeight - height * scale) / 2}px`;
    await new Promise((resolve) => printWindow.requestAnimationFrame(resolve));
    printWindow.addEventListener("afterprint", cleanup, { once: true });
    printWindow.focus();
    printWindow.print();
  } catch (error) {
    cleanup();
    throw error;
  }
}
