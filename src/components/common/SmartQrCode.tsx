import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface SmartQrCodeProps {
  value: string;
  size?: number;
  className?: string;
}

export const SmartQrCode: React.FC<SmartQrCodeProps> = ({ value, size = 112, className = '' }) => {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(value || 'SMARTLIBRARY', {
      width: size * 2,
      margin: 1,
      color: { dark: '#000000', light: '#FFFFFF' },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [value, size]);

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`bg-slate-100 border border-black rounded-lg flex items-center justify-center text-[10px] font-mono ${className}`}
      >
        QR...
      </div>
    );
  }

  return (
    <img
      src={dataUrl}
      alt={`QR Code: ${value}`}
      style={{ width: size, height: size }}
      className={`rounded-lg border border-black bg-white ${className}`}
    />
  );
};
