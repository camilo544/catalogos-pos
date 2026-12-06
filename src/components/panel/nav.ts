import { LuHouse, LuPackage, LuBookOpen, LuClipboardList, LuUsers, LuTag, LuSettings } from "react-icons/lu";

export const mainNav = [
  { href: "/inicio", label: "Inicio", icon: LuHouse },
  { href: "/productos", label: "Productos", icon: LuPackage },
  { href: "/catalogos", label: "Catálogos", icon: LuBookOpen },
  { href: "/ordenes", label: "Órdenes", icon: LuClipboardList },
  { href: "/red", label: "Red de ventas", icon: LuUsers },
  { href: "/ofertas", label: "Ofertas", icon: LuTag },
];

export const settingsNav = { href: "/configuracion", label: "Configuración", icon: LuSettings };
