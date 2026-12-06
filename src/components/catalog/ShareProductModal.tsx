"use client";
import { createContext, useState } from "react";
import { FiX, FiCopy, FiCheck, FiLink } from "react-icons/fi";
import { FaWhatsapp, FaFacebookF, FaInstagram, FaTelegramPlane } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";

/** ProductCard lo consume para mostrar el botón de compartir; sin provider no se muestra. */
export const ShareContext = createContext<((productId: string, name: string, image?: string) => void) | null>(null);

interface Props {
  shareUrl: string;
  productName: string;
  productImage?: string;
  onClose: () => void;
}

export default function ShareProductModal({ shareUrl, productName, productImage, onClose }: Props) {
  const [copied, setCopied] = useState(false);

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(`¡Mira este producto! ${productName}`);

  const shareOptions = [
    { name: "WhatsApp", icon: <FaWhatsapp size={22} />, color: "#25D366", url: `https://wa.me/?text=${encodedText}%20${encodedUrl}` },
    { name: "Facebook", icon: <FaFacebookF size={20} />, color: "#1877F2", url: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}` },
    { name: "X", icon: <FaXTwitter size={20} />, color: "#000000", url: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}` },
    { name: "Telegram", icon: <FaTelegramPlane size={20} />, color: "#0088cc", url: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}` },
    { name: "Instagram", icon: <FaInstagram size={20} />, color: "#E4405F", url: null }, // sin share URL directo: copia el link
  ];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch { /* ignore */ }
  };

  const handleShare = (url: string | null) => {
    if (url) window.open(url, "_blank", "noopener,noreferrer");
    else handleCopy();
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-sm bg-white rounded-t-3xl sm:rounded-3xl p-6 pb-8 shadow-2xl"
        style={{ animation: "shareSlideUp 0.3s ease-out" }}
        onClick={(e) => e.stopPropagation()}
      >
        <style>{`@keyframes shareSlideUp { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: translateY(0); } }`}</style>

        <button onClick={onClose} aria-label="Cerrar" className="absolute top-4 right-4 w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors">
          <FiX size={16} />
        </button>

        <div className="flex items-center gap-3 mb-5">
          {productImage && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={productImage} alt={productName} className="w-14 h-14 rounded-xl object-cover flex-shrink-0" />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">Compartir producto</p>
            <p className="text-sm font-semibold text-gray-800 truncate">{productName}</p>
          </div>
        </div>

        <div className="grid grid-cols-5 gap-3 mb-5">
          {shareOptions.map((option) => (
            <button key={option.name} onClick={() => handleShare(option.url)} className="flex flex-col items-center gap-1.5 group">
              <div className="w-12 h-12 rounded-full flex items-center justify-center text-white transition-transform group-hover:scale-110 group-active:scale-95" style={{ background: option.color }}>
                {option.icon}
              </div>
              <span className="text-[10px] text-gray-500 font-medium">{option.name}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 bg-gray-50 rounded-xl p-2 border border-gray-200">
          <div className="w-8 h-8 rounded-lg bg-gray-200 flex items-center justify-center flex-shrink-0">
            <FiLink size={14} className="text-gray-500" />
          </div>
          <p className="flex-1 text-xs text-gray-600 truncate">{shareUrl}</p>
          <button onClick={handleCopy} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${copied ? "bg-green-100 text-green-700" : "bg-orange-500 text-white hover:bg-orange-600"}`}>
            {copied ? <FiCheck size={12} /> : <FiCopy size={12} />}
            {copied ? "Copiado" : "Copiar"}
          </button>
        </div>
      </div>
    </div>
  );
}
