// App.js
import { useState, useCallback } from "react";
import { enviarJSON } from "./api/api.camera";
import QrScanner from "./func/QrScanner";
import "./App.css";

const CONTRASEÑA_VALIDA = "HASD984SKJDFDS8904R3NM40SFI34NSU1M2V";

export default function App() {
  const [producto, setProducto] = useState(null);
  const [tipoMovimiento, setTipoMovimiento] = useState(null);
  const [mensaje, setMensaje] = useState("");
  const [loading, setLoading] = useState(false);

  // Memoizar la función para evitar re-renders innecesarios del QrScanner
  const handleQrData = useCallback((qrData) => {
    try {
      const data = JSON.parse(qrData);

      if (data.contraseña !== CONTRASEÑA_VALIDA) {
        setMensaje("❌ QR inválido: clave incorrecta");
        return;
      }

      // Validar que tenga los campos requeridos
      if (!data.nombre || !data.sku || data.precio === undefined) {
        setMensaje("❌ QR inválido: faltan datos del producto");
        return;
      }

      setProducto(data);
      setMensaje("✅ Producto escaneado correctamente");
    } catch (err) {
      setMensaje("❌ Error: El código QR no contiene datos válidos");
      console.error("Error parsing QR:", err);
    }
  }, []);

  const enviar = async () => {
    if (!tipoMovimiento) {
      setMensaje("⚠️ Debes seleccionar si es entrada o salida");
      return;
    }

    if (!producto) {
      setMensaje("❌ No hay producto para enviar");
      return;
    }

    setLoading(true);

    try {
      const productoConMovimiento = {
        ...producto,
        movimiento: tipoMovimiento,
        timestamp: new Date().toISOString(), // Agregar timestamp
      };


      await enviarJSON(productoConMovimiento);
      setMensaje("✅ Información enviada correctamente");

      // Resetear para otro escaneo
      setTimeout(() => {
        resetearFormulario();
      }, 2000);
    } catch (error) {
      setMensaje("❌ Error al enviar la información");
      console.error("Error enviando datos:", error);
    } finally {
      setLoading(false);
    }
  };

  const resetearFormulario = () => {
    setProducto(null);
    setTipoMovimiento(null);
    setMensaje("Listo para escanear otro producto");
  };

  const cancelarEscaneo = () => {
    resetearFormulario();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 p-4">
      <div className="max-w-md mx-auto bg-neutral-800 text-white rounded-xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4 text-center">
          <h1 className="text-xl font-bold">📦 Escáner de Productos</h1>
        </div>

        <div className="p-4 space-y-4">
          {/* Mensaje de estado */}
          {mensaje && (
            <div
              className={`p-3 rounded-lg text-sm text-center font-medium ${
                mensaje.includes("❌")
                  ? "bg-red-900/50 border border-red-700 text-red-200"
                  : mensaje.includes("⚠️")
                  ? "bg-yellow-900/50 border border-yellow-700 text-yellow-200"
                  : "bg-green-900/50 border border-green-700 text-green-200"
              }`}
            >
              {mensaje}
            </div>
          )}

          {!producto ? (
            <div className="text-center space-y-4">
              <p className="text-gray-300">
                Escanea un código QR para comenzar:
              </p>
              <div className="bg-black/20 rounded-lg p-4">
                <QrScanner onScanSuccess={handleQrData} />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Información del producto */}
              <div className="bg-black/30 p-4 rounded-lg space-y-3">
                <h3 className="font-semibold text-lg text-center mb-3">
                  Información del Producto
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-400">📦 Producto:</span>
                    <span className="font-medium">{producto.nombre}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">🔢 SKU:</span>
                    <span className="font-mono">{producto.sku}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">💰 Precio:</span>
                    <span className="font-semibold text-green-400">
                      ${Number(producto.precio).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Tipo de movimiento */}
              <div className="space-y-2">
                <p className="text-sm text-gray-300 text-center">
                  Selecciona el tipo de movimiento:
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setTipoMovimiento("entrada")}
                    disabled={loading}
                    className={`px-4 py-3 rounded-lg font-medium transition-all duration-200 ${
                      tipoMovimiento === "entrada"
                        ? "bg-blue-600 ring-2 ring-blue-400"
                        : "bg-blue-500 hover:bg-blue-600 active:scale-95"
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    📥 Entrada
                  </button>
                  <button
                    onClick={() => setTipoMovimiento("salida")}
                    disabled={loading}
                    className={`px-4 py-3 rounded-lg font-medium transition-all duration-200 ${
                      tipoMovimiento === "salida"
                        ? "bg-red-600 ring-2 ring-red-400"
                        : "bg-red-500 hover:bg-red-600 active:scale-95"
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    📤 Salida
                  </button>
                </div>
              </div>

              {/* Botones de acción */}
              <div className="space-y-2">
                <button
                  onClick={enviar}
                  disabled={loading || !tipoMovimiento}
                  className="w-full px-4 py-3 bg-green-600 hover:bg-green-700 
                           disabled:bg-gray-600 disabled:cursor-not-allowed
                           rounded-lg font-medium transition-all duration-200
                           active:scale-95 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Enviando...
                    </>
                  ) : (
                    <>🚀 Enviar Información</>
                  )}
                </button>

                <button
                  onClick={cancelarEscaneo}
                  disabled={loading}
                  className="w-full px-4 py-2 bg-gray-600 hover:bg-gray-700 
                           disabled:opacity-50 disabled:cursor-not-allowed
                           rounded-lg font-medium transition-all duration-200
                           active:scale-95"
                >
                  🔄 Escanear Otro Producto
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
