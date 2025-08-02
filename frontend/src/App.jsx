// App.js
import { useState } from "react";
import { enviarFoto } from "./api/api.camera";
import QrScanner from "./func/QrScanner";
import "./App.css";

export default function App() {
  const [producto, setProducto] = useState(null);
  const [tipoMovimiento, setTipoMovimiento] = useState(null);
  const [mensaje, setMensaje] = useState("");

  const handleQrData = (qrData) => {
    try {
      const data = JSON.parse(qrData);

      if (data.contraseña !== "HASD984SKJDFDS8904R3NM40SFI34NSU1M2V") {
        setMensaje("❌ QR inválido: clave incorrecta");
        return;
      }

      setProducto(data);
      setMensaje("✅ Producto escaneado");
    } catch (err) {
      setMensaje("❌ El código no contiene un JSON válido");
    }
  };

  const enviar = () => {
    if (!tipoMovimiento) {
      setMensaje("⚠️ Debes seleccionar si es entrada o salida");
      return;
    }

    const productoConMovimiento = {
      ...producto,
      movimiento: tipoMovimiento,
    };

    enviarFoto(productoConMovimiento);
    setMensaje("✅ Enviado correctamente al webhook");

    // Resetear para otro escaneo
    setTimeout(() => {
      setProducto(null);
      setTipoMovimiento(null);
      setMensaje("Listo para escanear otro producto");
    }, 2000);
  };

  return (
    <div className="p-4 bg-neutral-800 text-white rounded-xl shadow-xl flex flex-col gap-4 items-center">
      <h1 className="text-xl font-bold">📦 Escáner de Productos</h1>

      {mensaje && (
        <div className="bg-black/40 p-2 rounded text-sm text-center max-w-sm">{mensaje}</div>
      )}

      {!producto ? (
        <div>
          <p>Escanea un código QR:</p>
          <QrScanner onScanSuccess={handleQrData} />
        </div>
      ) : (
        <div className="w-full max-w-lg bg-black/30 p-4 rounded space-y-4">
          <div>
            <p><strong>📦 Producto:</strong> {producto.nombre}</p>
            <p><strong>🔢 SKU:</strong> {producto.sku}</p>
            <p><strong>💰 Precio:</strong> ${producto.precio}</p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setTipoMovimiento("entrada")}
              className={`px-4 py-2 rounded ${
                tipoMovimiento === "entrada"
                  ? "bg-blue-700"
                  : "bg-blue-500 hover:bg-blue-600"
              }`}
            >
              Entrada
            </button>
            <button
              onClick={() => setTipoMovimiento("salida")}
              className={`px-4 py-2 rounded ${
                tipoMovimiento === "salida"
                  ? "bg-red-700"
                  : "bg-red-500 hover:bg-red-600"
              }`}
            >
              Salida
            </button>
          </div>

          <button
            onClick={enviar}
            className="w-full mt-4 px-4 py-2 bg-green-600 hover:bg-green-700 rounded"
          >
            Enviar Información
          </button>
        </div>
      )}
    </div>
  );
}
