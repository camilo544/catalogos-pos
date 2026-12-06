"use client";

import { useCallback, useEffect, useState } from "react";
import Modal from "@/components/panel/Modal";
import { useFeedback } from "@/components/panel/feedback";
import FlystockLoader from "@/components/ui/FlystockLoader";
import { getProduct, type ProductItem } from "@/lib/products";
import ProductEditor from "./edit/ProductEditor";

/** Editor de producto en ventana modal. `onSaved` refresca la lista cada vez que una pestaña guarda. */
export default function EditProductModal({ productId, onClose, onSaved }: { productId: string; onClose: () => void; onSaved: () => void }) {
  const { confirm } = useFeedback();
  const [product, setProduct] = useState<ProductItem | null>(null);
  const [error, setError] = useState("");
  const [dirty, setDirty] = useState(false);

  useEffect(() => { getProduct(productId).then(setProduct).catch((e: Error) => setError(e.message)); }, [productId]);

  const close = useCallback(async () => {
    if (dirty && !(await confirm({ title: "Cambios sin guardar", message: "Tienes cambios sin guardar. Si cierras ahora se perderán.", confirmText: "Cerrar sin guardar", cancelText: "Seguir editando", danger: true }))) return;
    onClose();
  }, [dirty, confirm, onClose]);

  return (
    <Modal title={product ? `Editar: ${product.name}` : "Editar producto"} onClose={close} size="lg">
      {error ? <p role="alert" className="py-8 text-center text-sm text-red-700">{error}</p>
        : !product ? <FlystockLoader size="medium" label="Cargando producto…" />
        : <ProductEditor product={product} dirty={dirty} onDirty={setDirty} onChange={(p) => { setProduct(p); onSaved(); }} />}
    </Modal>
  );
}
