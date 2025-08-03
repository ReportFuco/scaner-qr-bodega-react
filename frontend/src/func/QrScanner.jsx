import { useEffect, useRef } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";

export default function QrScanner({ onScanSuccess }) {
  const scannerRef = useRef(null);
  const elementRef = useRef(null);

  useEffect(() => {
    // Limpiar cualquier scanner previo
    if (scannerRef.current) {
      scannerRef.current.clear().catch(console.error);
      scannerRef.current = null;
    }

    // Crear un ID único para este render
    const scannerId = `reader-${Date.now()}`;
    
    // Actualizar el elemento con el nuevo ID
    if (elementRef.current) {
      elementRef.current.id = scannerId;
    }

    const scanner = new Html5QrcodeScanner(scannerId, {
      fps: 10,
      qrbox: 250,
    });

    scannerRef.current = scanner;

    const handleSuccess = (decodedText) => {
      // Limpiar el scanner después de un escaneo exitoso
      scanner.clear().catch(console.error);
      scannerRef.current = null;
      onScanSuccess(decodedText);
    };

    const handleError = (error) => {
      // Silenciar errores comunes del scanner
      if (!error.includes("No MultiFormat Readers") && 
          !error.includes("NotFoundException")) {
        console.warn("QR error:", error);
      }
    };

    scanner.render(handleSuccess, handleError);

    // Cleanup function
    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(console.error);
        scannerRef.current = null;
      }
    };
  }, [onScanSuccess]);

  return (
    <div className="relative">
      <div 
        ref={elementRef}
        id="reader"
        className="rounded-lg overflow-hidden"
        style={{ maxWidth: '100%' }}
      />
      <div className="mt-2 text-xs text-gray-400 text-center">
        Apunta la cámara hacia el código QR
      </div>
    </div>
  );
}