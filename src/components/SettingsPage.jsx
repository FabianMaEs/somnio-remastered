import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Download, Upload, Trash2, RefreshCw, Check, AlertCircle } from 'lucide-react';
import { dbService } from '../services/db';

export function SettingsPage({ onBack, dreamCount, onDataChanged }) {
  const [exporting, setExporting] = useState(false);
  const [importStatus, setImportStatus] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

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
        const array = Array.isArray(parsed) ? parsed : parsed.dreams || [];
        if (array.length === 0) {
          setImportStatus({ error: 'No se encontraron sueños válidos en el archivo JSON.' });
          return;
        }

        const result = await dbService.importDreams(array);
        setImportStatus({ success: `Se importaron ${result.imported} sueños.` });
        if (onDataChanged) onDataChanged();
      } catch {
        setImportStatus({ error: 'Formato JSON inválido.' });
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
    onBack();
  };

  const handleReloadSeed = async () => {
    await dbService.init();
    if (onDataChanged) onDataChanged();
    setImportStatus({ success: 'Datos iniciales recargados.' });
  };

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <header className="sticky top-0 z-30 w-full bg-canvas border-b border-line">
        <div className="max-w-[480px] mx-auto px-4 h-14 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            className="h-9 pr-2 -ml-1 rounded-lg text-ink inline-flex items-center gap-1.5 text-body font-medium whitespace-nowrap"
          >
            <ArrowLeft className="w-5 h-5 shrink-0" />
            <span>Atrás</span>
          </button>

          <h1 className="text-body font-semibold text-ink whitespace-nowrap">Configuración</h1>

          <span className="text-meta font-mono text-ink-subtle whitespace-nowrap">
            {dreamCount}
          </span>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[480px] mx-auto px-4 py-4 pb-10 space-y-6">
        {importStatus && (
          <div
            className={`p-3.5 rounded-xl border flex items-center gap-2 text-meta font-medium ${
              importStatus.success
                ? 'bg-lucid-bg border-lucid-line text-lucid-ink'
                : 'bg-danger-bg border-danger-line text-danger-ink'
            }`}
          >
            {importStatus.success ? (
              <Check className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{importStatus.success || importStatus.error}</span>
          </div>
        )}

        {/* Exportar */}
        <section className="space-y-2.5">
          <h2 className="text-meta font-semibold text-ink-muted">Exportar respaldo</h2>

          <div className="space-y-2">
            <button
              type="button"
              onClick={handleExportSomnioJSON}
              disabled={exporting}
              className="w-full p-3.5 rounded-xl bg-surface border border-line hover:border-line-strong flex items-center justify-between gap-3 text-left transition-colors"
            >
              <div>
                <span className="block text-body font-medium text-ink">Formato Somnio</span>
                <span className="block text-meta text-ink-muted">JSON original compatible</span>
              </div>
              <Download className="w-4 h-4 text-ink-muted shrink-0" />
            </button>

            <button
              type="button"
              onClick={handleExportFullJSON}
              disabled={exporting}
              className="w-full p-3.5 rounded-xl bg-surface border border-line hover:border-line-strong flex items-center justify-between gap-3 text-left transition-colors"
            >
              <div>
                <span className="block text-body font-medium text-ink">Backup completo</span>
                <span className="block text-meta text-ink-muted">JSON con toda la metadata</span>
              </div>
              <Download className="w-4 h-4 text-ink-muted shrink-0" />
            </button>

            <button
              type="button"
              onClick={handleExportMarkdown}
              disabled={exporting}
              className="w-full p-3.5 rounded-xl bg-surface border border-line hover:border-line-strong flex items-center justify-between gap-3 text-left transition-colors"
            >
              <div>
                <span className="block text-body font-medium text-ink">Documento Markdown</span>
                <span className="block text-meta text-ink-muted">Archivo .md para lectura</span>
              </div>
              <Download className="w-4 h-4 text-ink-muted shrink-0" />
            </button>
          </div>
        </section>

        {/* Importar */}
        <section className="space-y-2.5 pt-2 border-t border-line">
          <h2 className="text-meta font-semibold text-ink-muted">Importar sueños</h2>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileImport}
            accept=".json"
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full p-4 rounded-xl border border-dashed border-line-strong bg-surface text-center space-y-1 transition-colors hover:border-accent"
          >
            <Upload className="w-5 h-5 text-accent mx-auto" />
            <span className="block text-body font-medium text-ink">Seleccionar archivo JSON</span>
            <span className="block text-meta text-ink-muted">
              Compatible con respaldos de Somnio
            </span>
          </button>
        </section>

        {/* Mantenimiento */}
        <section className="space-y-2.5 pt-2 border-t border-line">
          <h2 className="text-meta font-semibold text-ink-muted">Mantenimiento</h2>

          <div className="space-y-2">
            <button
              type="button"
              onClick={handleReloadSeed}
              className="w-full h-11 px-3.5 rounded-xl bg-surface border border-line text-meta font-medium text-ink inline-flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-4 h-4 text-ink-muted" />
              <span>Recargar datos iniciales</span>
            </button>

            <button
              type="button"
              onClick={handleClearAll}
              className={`w-full h-11 px-3.5 rounded-xl border text-meta font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
                confirmClear
                  ? 'bg-danger-ink border-danger-ink text-white'
                  : 'bg-danger-bg border-danger-line text-danger-ink'
              }`}
            >
              <Trash2 className="w-4 h-4" />
              <span>
                {confirmClear ? 'Toca de nuevo para confirmar borrado' : 'Borrar toda la base de datos'}
              </span>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
