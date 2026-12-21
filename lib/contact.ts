export function whatsappMessage(message: string) {
  return "https://wa.me/237640235310?text=" + encodeURIComponent(message);
}

export function whatsapp(label?: string) {
  return whatsappMessage(
    `Bonjour OHANA HOME, je souhaite obtenir des informations${label ? " sur le terrain " + label : " sur vos terrains"}.`,
  );
}
