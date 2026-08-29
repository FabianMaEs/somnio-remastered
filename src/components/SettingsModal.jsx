import React, { useState, useRef } from 'react';
import { X, Download, Upload, Trash2, RefreshCw, Shield, FileText, Database, Check, AlertCircle } from 'lucide-react';
import { dbService } from '../services/db';

export function SettingsModal({
  isOpen,
  onClose,
  dreamCount,
  onDataChanged
}) {
  const [exporting, setExporting] = useState(false);
  const [importStatus, setImportStatus] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const downloadFile = (content, fileName, contentType) => {
    const a = document.createElement('a');
    const file = new Blob([content], { type: contentType });
    a.href = URL.createObjectURL(file);
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const handleExportSomnioJSON = async () => {
    setExporting(true);
    try {
      const json = await dbService.exportOriginalSomnioJSON();
      downloadFile(json, `somnio_dream_history_${Date.now()}.json`, 'application/json');
    } finally {
      setExporting(false);
    }
  };

  const handleExportFullJSON = async () => {
    setExporting(true);
    try {
      const json = await dbService.exportFullJSON();
      downloadFile(json, `somnio_full_backup_${Date.now()}.json`, 'application/json');
    } finally {
      setExporting(false);
    }
  };

  const handleExportMarkdown = async () => {
    setExporting(true);
    try {
      const md = await dbService.exportMarkdown();
      downloadFile(md, `somnio_diario_${Date.now()}.md`, 'text/markdown');
    } finally {
      setExporting(false);
    }
  };

  const handleFileImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        const array = Array.isArray(parsed) ? parsed : (parsed.dreams || []);
        if (array.length === 0) {
          setImportStatus({ error: 'No se encontraron sueños válidos en el archivo JSON.' });
          return;
        }

        const result = await dbService.importDreams(array);
        setImportStatus({ success: `Se importaron ${result.imported} sueños exitosamente.` });
        if (onDataChanged) onDataChanged();
      } catch (err) {
        setImportStatus({ error: 'Error al procesar el archivo JSON: formato inválido.' });
      }
    };
    reader.readAsText(file);
  };

  const handleClearAll = async () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    await dbService.clearAll();
    setConfirmClear(false);
    if (onDataChanged) onDataChanged();
    onClose();
  };

  const handleReloadSeed = async () => {
    await dbService.init();
    if (onDataChanged) onDataChanged();
    setImportStatus({ success: 'Historial semilla recargado correctamente.' });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="glass-modal rounded-3xl w-full max-w-xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-violet-900/40 bg-night-900/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-300">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-semibold text-lg text-slate-100">Configuración & Copias de Seguridad</h2>
              <p className="text-xs text-slate-400">
                {dreamCount} sueños almacenados localmente en tu dispositivo
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6 overflow-y-auto">
          
          {/* Status Message */}
          {importStatus && (
            <div className={`p-3.5 rounded-2xl flex items-center gap-2 text-xs font-semibold ${
              importStatus.success
                ? 'bg-emerald-950/80 border border-emerald-500/40 text-emerald-300'
                : 'bg-rose-950/80 border border-rose-500/40 text-rose-300'
            }`}>
              {importStatus.success ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
              <span>{importStatus.success || importStatus.error}</span>
            </div>
          )}

          {/* Export Section */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Download className="w-4 h-4 text-violet-400" />
              Exportar Sueños
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                onClick={handleExportSomnioJSON}
                disabled={exporting}
                className="p-3 rounded-2xl bg-night-900/80 hover:bg-violet-900/40 border border-violet-900/40 text-left transition-colors"
              >
                <span className="font-bold text-xs text-slate-200 block">Formato Somnio</span>
                <span className="text-[11px] text-slate-400 block mt-0.5">JSON original compatible</span>
              </button>

              <button
                onClick={handleExportFullJSON}
                disabled={exporting}
                className="p-3 rounded-2xl bg-night-900/80 hover:bg-violet-900/40 border border-violet-900/40 text-left transition-colors"
              >
                <span className="font-bold text-xs text-slate-200 block">Backup Completo</span>
                <span className="text-[11px] text-slate-400 block mt-0.5">JSON con toda la metadata</span>
              </button>

              <button
                onClick={handleExportMarkdown}
                disabled={exporting}
                className="p-3 rounded-2xl bg-night-900/80 hover:bg-violet-900/40 border border-violet-900/40 text-left transition-colors"
              >
                <span className="font-bold text-xs text-slate-200 block">Libro Markdown</span>
                <span className="text-[11px] text-slate-400 block mt-0.5">Documento .md formateado</span>
              </button>
            </div>
          </div>

          {/* Import Section */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Upload className="w-4 h-4 text-sky-400" />
              Importar Sueños
            </h3>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileImport}
              accept=".json"
              className="hidden"
            />

            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full p-4 rounded-2xl border border-dashed border-violet-800/60 hover:border-violet-500 bg-night-900/40 text-center transition-colors group"
            >
              <Upload className="w-6 h-6 text-violet-400 mx-auto mb-1 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold text-slate-200 block">Seleccionar archivo JSON</span>
              <span className="text-[11px] text-slate-400 block mt-0.5">
                Carga tu archivo de Somnio o copia de seguridad
              </span>
            </button>
          </div>

          {/* Advanced / Maintenance */}
          <div className="space-y-3 pt-2 border-t border-slate-800/80">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Mantenimiento
            </h3>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={handleReloadSeed}
                className="px-3.5 py-2 rounded-xl bg-night-900 hover:bg-night-850 border border-slate-800 text-slate-300 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5 text-violet-400" />
                <span>Recargar Semilla Inicial</span>
              </button>

              <button
                onClick={handleClearAll}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                  confirmClear
                    ? 'bg-rose-600 text-white animate-pulse'
                    : 'bg-rose-950/40 hover:bg-rose-950/80 border border-rose-900/40 text-rose-300'
                }`}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{confirmClear ? '¿Seguro? Click para confirmar borrado total' : 'Borrar Toda la Base de Datos'}</span>
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
