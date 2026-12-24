export function whatsappMessage(message: string) {
  return "https://wa.me/237640235310?text=" + encodeURIComponent(message);
}

export function whatsapp(label?: string) {
  return whatsappMessage(
    label
      ? "Bonjour OHANA HOME SCI, je souhaite obtenir des informations sur " + label + ". Pourriez-vous préciser les disponibilités, les documents consultables et les modalités de visite ?"
      : "Bonjour OHANA HOME SCI, je souhaite obtenir des informations sur vos terrains.",
  );
}
