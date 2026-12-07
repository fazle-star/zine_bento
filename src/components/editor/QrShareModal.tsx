import React, { useEffect, useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Check, Copy, Download, ExternalLink, QrCode, X } from 'lucide-react';
import { Link } from 'react-router-dom';

interface QrShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  username: string;
  isPublished: boolean;
}

export function QrShareModal({
  isOpen,
  onClose,
  username,
  isPublished,
}: QrShareModalProps) {
  const [copied, setCopied] = useState(false);
  const qrWrapperRef = useRef<HTMLDivElement | null>(null);

  const cleanHandle = username.trim().replace(/^@/, '') || 'demo';
  const relativePath = `/@${cleanHandle}`;
  const fullUrl =
    typeof window !== 'undefined' ? `${window.location.origin}${relativePath}` : relativePath;

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadPng = () => {
    const canvas = qrWrapperRef.current?.querySelector('canvas');
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `zinebento-${cleanHandle}-qr.png`;
    link.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
    >
      <div className="w-full max-w-md rounded-[24px] bg-[#F4F4F2] text-[#141414] border-2 border-[#141414] shadow-[6px_6px_0px_#141414] p-6">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#6D28D9]">
              <QrCode className="w-4 h-4" />
              <span>Share Corner</span>
            </div>
            <h2 id="qr-modal-title" className="text-2xl font-extrabold tracking-tight mt-0.5">
              @{cleanHandle} QR Sticker
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close QR share modal"
            className="p-2 rounded-xl border-2 border-[#141414] bg-white hover:bg-[#D4FF33]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-col items-center p-6 rounded-2xl bg-white border-2 border-[#141414] shadow-[4px_4px_0px_#141414] mb-5">
          <div ref={qrWrapperRef} className="p-3 bg-white rounded-xl border border-[#141414]/15">
            <QRCodeCanvas
              value={fullUrl}
              size={196}
              bgColor="#FFFFFF"
              fgColor="#141414"
              level="M"
              includeMargin
            />
          </div>
          <div className="mt-3 text-sm font-extrabold">@{cleanHandle}</div>
          <div className="text-xs font-medium text-[#141414]/70 mt-0.5">
            {isPublished ? 'Live public corner' : 'Preview showcase link'}
          </div>
        </div>

        <div className="flex items-center gap-2 mb-4">
          <input
            type="text"
            readOnly
            aria-label="Public profile URL"
            value={fullUrl}
            className="flex-1 px-3 py-2.5 rounded-xl bg-white border-2 border-[#141414] text-xs font-bold truncate"
          />
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#141414] text-[#D4FF33] border-2 border-[#141414] text-xs font-extrabold whitespace-nowrap shrink-0 hover:bg-[#262626]"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleDownloadPng}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#D4FF33] text-[#141414] border-2 border-[#141414] shadow-[3px_3px_0px_#141414] text-xs font-extrabold hover:translate-x-[-1px] hover:translate-y-[-1px] transition-transform"
          >
            <Download className="w-4 h-4" />
            <span>Download PNG</span>
          </button>
          <Link
            to={relativePath}
            onClick={onClose}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#B469FF] text-[#141414] border-2 border-[#141414] shadow-[3px_3px_0px_#141414] text-xs font-extrabold hover:translate-x-[-1px] hover:translate-y-[-1px] transition-transform"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Open Profile</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
