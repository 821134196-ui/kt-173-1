import React from 'react';
import { Image, FileText } from 'lucide-react';
import { exportAsPNG, exportAsPDF } from './exportUtils';

interface ExportToolbarProps {
  targetRef: React.RefObject<HTMLElement>;
  filename?: string;
}

export const ExportToolbar: React.FC<ExportToolbarProps> = ({ targetRef, filename = 'journey-map' }) => {
  const handlePNG = async () => {
    if (!targetRef.current) return;
    await exportAsPNG(targetRef.current, filename);
  };

  const handlePDF = async () => {
    if (!targetRef.current) return;
    await exportAsPDF(targetRef.current, filename);
  };

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={handlePNG}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:border-slate-300 transition-colors"
        title="导出为 PNG 图片"
      >
        <Image size={14} /> PNG
      </button>
      <button
        onClick={handlePDF}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:border-slate-300 transition-colors"
        title="导出为 PDF 文档"
      >
        <FileText size={14} /> PDF
      </button>
    </div>
  );
};
