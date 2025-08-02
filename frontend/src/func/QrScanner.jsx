import { useEffect } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";

export default function QrScanner({ onScanSuccess }) {
  useEffect(() => {
    const scanner = new Html5QrcodeScanner("reader", {
      fps: 10,
      qrbox: 250,
    });

    scanner.render(onScanSuccess, (error) => {
      console.warn("QR error:", error);
    });

    return () => {
      scanner.clear();
    };
  }, [onScanSuccess]);

  return <div id="reader" />;
}
