// api/webhook.js
import axios from "axios";

const WEBHOOK_URL = "https://n8n.fucolabs.dev/webhook-test/a7cf1307-a839-4ffb-8721-5d5dcc90a2dc";

export const enviarFoto = async (producto) => {
  try {
    const response = await axios.post(WEBHOOK_URL, {
      producto: producto,
    });
    console.log("✅ Imagen y producto enviados:", response.data);
  } catch (error) {
    console.error("❌ Error al enviar la imagen:", error);
  }
};
