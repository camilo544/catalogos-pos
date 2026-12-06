"use client";

import { useCallback, useState } from "react";
import Modal from "@/components/panel/Modal";
import { useFeedback } from "@/components/panel/feedback";
import CatalogForm from "./CatalogForm";

export default function NewCatalogModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const { confirm } = useFeedback();
  const [dirty, setDirty] = useState(false);
  const close = useCallback(async () => {
    if (dirty && !(await confirm({ title: "Descartar catálogo", message: "Aún no lo has creado. Si cierras ahora se perderán los datos.", confirmText: "Descartar", cancelText: "Seguir editando", danger: true }))) return;
    onClose();
  }, [dirty, confirm, onClose]);
  return (
    <Modal title="Nuevo catálogo" onClose={close}>
      <CatalogForm onCreated={onCreated} onDirty={setDirty} />
    </Modal>
  );
}
