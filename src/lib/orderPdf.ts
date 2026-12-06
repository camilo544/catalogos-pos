import { cop, STATUS_META, whatsappDigits, type Order } from "./orders";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://api.flystock.com.co/api";

/** Foto del producto como JPEG pequeño en base64. Pasa por el image-proxy del backend porque el CDN no permite leerla desde el navegador. */
async function photo(url?: string | null): Promise<string | null> {
  if (!url) return null;
  try {
    const res = await fetch(`${API_URL}/image-proxy?url=${encodeURIComponent(url)}`);
    if (!res.ok) return null;
    const bmp = await createImageBitmap(await res.blob());
    const scale = Math.min(1, 120 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(bmp.width * scale)); c.height = Math.max(1, Math.round(bmp.height * scale));
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(bmp, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.8);
  } catch { return null; }
}

/** Descarga la orden como PDF (jsPDF se carga solo al pedirlo, para no pesar en el panel). */
export async function downloadOrderPdf(order: Order, storeName: string): Promise<void> {
  const { jsPDF } = await import("jspdf");
  const photos = await Promise.all(order.items.map((i) => photo(i.productImageUrl)));
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), M = 40;
  let y = M;
  const text = (t: string, x: number, size = 10, bold = false, color = 20) => { doc.setFont("helvetica", bold ? "bold" : "normal"); doc.setFontSize(size); doc.setTextColor(color); doc.text(t, x, y); };

  text(storeName, M, 11, true); y += 22;
  text(`Orden #${order.orderNumber}`, M, 20, true);
  doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.setTextColor(90);
  doc.text(`${new Date(order.createdAt).toLocaleString("es-CO")} · ${STATUS_META[order.status].label}`, W - M, y, { align: "right" }); y += 26;

  const place = [order.customerNeighborhood, order.customerCity, order.customerDepartment].filter(Boolean).join(", ");
  const lines: [string, string | null | undefined][] = [
    ["Cliente", order.customerName], ["Teléfono", order.customerPhone], ["Correo", order.customerEmail],
    ["Dirección", [order.customerAddress, place].filter(Boolean).join(" — ")], ["Guía de envío", order.trackingNumber], ["Notas", order.notes],
  ];
  for (const [k, v] of lines) {
    if (!v) continue;
    text(`${k}:`, M, 10, true);
    const wrapped = doc.splitTextToSize(String(v), W - M * 2 - 90) as string[];
    doc.setFont("helvetica", "normal"); doc.setTextColor(20);
    wrapped.forEach((l, i) => doc.text(l, M + 90, y + i * 13));
    y += Math.max(1, wrapped.length) * 13 + 3;
  }

  y += 10; doc.setDrawColor(210); doc.line(M, y, W - M, y); y += 18;
  text("Producto", M + 52, 9, true, 90); text("Cant.", W - M - 170, 9, true, 90);
  doc.text("Precio", W - M - 90, y, { align: "right" }); doc.text("Subtotal", W - M, y, { align: "right" }); y += 10;

  order.items.forEach((it, i) => {
    const rowH = 46;
    if (y + rowH > H - 80) { doc.addPage(); y = M; }
    if (photos[i]) doc.addImage(photos[i]!, "JPEG", M, y, 40, 40);
    const variant = (it.variantOptions ?? []).map((v) => `${v.variantName}: ${v.optionValue}`).join(" · ");
    doc.setFont("helvetica", "bold"); doc.setFontSize(10); doc.setTextColor(20);
    doc.text((doc.splitTextToSize(it.productName, W - M * 2 - 260) as string[]).slice(0, 2), M + 52, y + 12);
    if (variant) { doc.setFont("helvetica", "normal"); doc.setFontSize(9); doc.setTextColor(90); doc.text(variant, M + 52, y + 36); }
    doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.setTextColor(20);
    doc.text(String(it.quantity), W - M - 170, y + 12);
    doc.text(cop.format(it.unitPrice), W - M - 90, y + 12, { align: "right" });
    doc.text(cop.format(it.totalPrice), W - M, y + 12, { align: "right" });
    y += rowH; doc.setDrawColor(235); doc.line(M, y - 4, W - M, y - 4);
  });

  y += 14; if (y > H - 60) { doc.addPage(); y = M; }
  doc.setFont("helvetica", "bold"); doc.setFontSize(13); doc.setTextColor(20);
  doc.text("Total", W - M - 150, y); doc.text(cop.format(order.totalAmount), W - M, y, { align: "right" });
  doc.save(`orden-${order.orderNumber}.pdf`);
}
