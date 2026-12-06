"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import Modal from "@/components/panel/Modal";

export default function QrModal({ name, url, onClose }: { name: string; url: string; onClose: () => void }) {
  const [src, setSrc] = useState("");
  useEffect(() => { QRCode.toDataURL(url, { width: 480, margin: 2 }).then(setSrc).catch(() => {}); }, [url]);

  return (
    <Modal title={`QR de ${name}`} onClose={onClose}>
      <div className="flex flex-col items-center gap-4">
        {src
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={src} alt={`Código QR del catálogo ${name}`} className="h-64 w-64" />
          : <div className="h-64 w-64 animate-pulse rounded-lg bg-gray-100" />}
        <p className="max-w-full break-all text-center text-xs text-gray-600">{url}</p>
        {src && <a href={src} download={`qr-${name}.png`} className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-ink hover:bg-gray-50">Descargar QR</a>}
      </div>
    </Modal>
  );
}
