"use client";

import { useCallback, useState } from "react";
import Modal from "@/components/panel/Modal";
import { useFeedback } from "@/components/panel/feedback";
import ProductWizard from "./ProductWizard";

export default function NewProductModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const { confirm } = useFeedback();
  const [dirty, setDirty] = useState(false);

  const close = useCallback(async () => {
    if (dirty && !(await confirm({ title: "Descartar producto", message: "Aún no lo has guardado. Si cierras ahora se perderán las fotos y los datos.", confirmText: "Descartar", cancelText: "Seguir editando", danger: true }))) return;
    onClose();
  }, [dirty, confirm, onClose]);

  return (
    <Modal title="Nuevo producto" onClose={close} size="lg">
      <ProductWizard onDirty={setDirty} onCreated={onCreated} />
    </Modal>
  );
}
