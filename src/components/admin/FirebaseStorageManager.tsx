import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  CloudUpload,
  Copy,
  Database,
  ExternalLink,
  HardDrive,
  Loader2,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { firebaseConfigStatus } from '../../firebase/config';
import {
  deletePublicAssetFromFirebaseStorage,
  formatBytesCompact,
  formatStorageError,
  loadPublicMediaManifest,
  LOCAL_PUBLIC_ASSETS,
  uploadPublicAssetToFirebaseStorage,
  type LocalPublicAssetEntry,
  type PublicAssetGroup,
  type PublicMediaUrlRecord,
} from '../../services/firebasePublicStorage';

const PUBLIC_STORAGE_RULES_SNIPPET = `rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read, write: if false;
    }
    function isVerifiedUser() {
      return request.auth != null && request.auth.token.email_verified == true;
    }
    function isBootstrappedSuperAdmin() {
      return isVerifiedUser()
        && request.auth.token.email is string
        && request.auth.token.email.lower() == 'chandrusk999@gmail.com';
    }
    function isAuthorizedTeacher() {
      return isBootstrappedSuperAdmin()
        || (isVerifiedUser()
            && firestore.exists(/databases/${firebaseConfigStatus.databaseId}/documents/users/$(request.auth.uid))
            && firestore.get(/databases/${firebaseConfigStatus.databaseId}/documents/users/$(request.auth.uid)).data.role in ['super_admin', 'teacher']
            && firestore.get(/databases/${firebaseConfigStatus.databaseId}/documents/users/$(request.auth.uid)).data.status == 'active');
    }
    match /teacher-documents/{documentId}/{fileName} {
      allow read, delete: if isAuthorizedTeacher();
      allow create, update: if isAuthorizedTeacher()
        && request.resource.size <= 150 * 1024 * 1024
        && request.resource.contentType == 'application/pdf';
    }
    match /extracted-images/{documentId}/{imageFile} {
      allow read, delete: if isAuthorizedTeacher();
      allow create, update: if isAuthorizedTeacher()
        && request.resource.size <= 20 * 1024 * 1024
        && request.resource.contentType.matches('^image/(png|jpeg|webp)$');
    }
    match /public-assets/{assetGroup}/{fileName} {
      allow read: if true;
      allow create, update: if isBootstrappedSuperAdmin()
        && assetGroup in ['textbooks', 'lba', 'images', 'audio', 'certificates', 'resources']
        && request.resource.size <= 150 * 1024 * 1024
        && (
          request.resource.contentType == 'application/pdf'
          || request.resource.contentType.matches('^image/(png|jpeg|webp|gif)$')
          || request.resource.contentType.matches('^audio/(mpeg|mp3|wav|ogg|mp4)$')
        );
      allow delete: if isBootstrappedSuperAdmin();
    }
  }
}`;

export function FirebaseStorageManager() {
  const { showToast } = useToast();
  const [records, setRecords] = useState<PublicMediaUrlRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [migratingAll, setMigratingAll] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [progressById, setProgressById] = useState<Record<string, number>>({});
  const [storageError, setStorageError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Direct new upload form
  const [uploadGroup, setUploadGroup] = useState<PublicAssetGroup>('textbooks');
  const [uploadLabel, setUploadLabel] = useState('');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadingNew, setUploadingNew] = useState(false);
  const [newUploadPct, setNewUploadPct] = useState(0);

  const loadRecords = async (force = false) => {
    setLoading(true);
    try {
      const list = await loadPublicMediaManifest(force);
      setRecords(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadRecords(true);
  }, []);

  const recordsByLocalPath = useMemo(() => {
    const map = new Map<string, PublicMediaUrlRecord>();
    for (const r of records) {
      if (r.localPath) map.set(r.localPath, r);
    }
    return map;
  }, [records]);

  const customUploadedRecords = useMemo(
    () => records.filter((r) => !r.localPath),
    [records]
  );

  const migratedCount = useMemo(
    () => LOCAL_PUBLIC_ASSETS.filter((a) => recordsByLocalPath.has(a.localPath)).length,
    [recordsByLocalPath]
  );

  const totalCloudBytes = useMemo(
    () => records.reduce((acc, r) => acc + (r.sizeBytes || 0), 0),
    [records]
  );

  const copyText = async (key: string, value: string, msg: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      showToast(msg, 'success');
      setTimeout(() => setCopiedKey(null), 2200);
    } catch {
      showToast('Could not copy automatically.', 'error');
    }
  };

  const migrateOne = async (entry: LocalPublicAssetEntry): Promise<boolean> => {
    setBusyId(entry.id);
    setStorageError(null);
    setProgressById((p) => ({ ...p, [entry.id]: 0 }));
    try {
      const resp = await fetch(entry.localPath);
      if (!resp.ok) {
        throw new Error(`Could not read local file ${entry.fileName} (HTTP ${resp.status}).`);
      }
      const blob = await resp.blob();
      const saved = await uploadPublicAssetToFirebaseStorage({
        id: entry.id,
        localPath: entry.localPath,
        fileName: entry.fileName,
        assetGroup: entry.assetGroup,
        file: blob,
        contentType: entry.contentType,
        label: entry.label,
        onProgress: (pct) => setProgressById((p) => ({ ...p, [entry.id]: pct })),
      });
      setRecords((prev) => {
        const rest = prev.filter((r) => r.id !== saved.id);
        return [...rest, saved].sort((a, b) => a.fileName.localeCompare(b.fileName));
      });
      return true;
    } catch (err) {
      setStorageError(formatStorageError(err));
      return false;
    } finally {
      setBusyId(null);
    }
  };

  const handleMigrateAllPending = async () => {
    const pending = LOCAL_PUBLIC_ASSETS.filter((a) => !recordsByLocalPath.has(a.localPath));
    if (pending.length === 0) {
      showToast('All local assets are already in Firebase Storage!', 'success');
      return;
    }
    setMigratingAll(true);
    setStorageError(null);
    let okCount = 0;
    for (const entry of pending) {
      const ok = await migrateOne(entry);
      if (ok) {
        okCount++;
      } else {
        // Stop on first Storage configuration/permission error so user sees exact fix immediately
        break;
      }
    }
    setMigratingAll(false);
    if (okCount === pending.length) {
      showToast(`Uploaded ${okCount} files to Firebase Storage!`, 'success');
    } else if (okCount > 0) {
      showToast(`Uploaded ${okCount} of ${pending.length} files. Check the message above.`, 'error');
    }
  };

  const handleUploadNewFile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) {
      showToast('Choose a PDF, image, or audio file first.', 'error');
      return;
    }
    setUploadingNew(true);
    setNewUploadPct(0);
    setStorageError(null);
    try {
      const saved = await uploadPublicAssetToFirebaseStorage({
        fileName: uploadFile.name,
        assetGroup: uploadGroup,
        file: uploadFile,
        contentType:
          uploadFile.type ||
          (uploadFile.name.toLowerCase().endsWith('.pdf')
            ? 'application/pdf'
            : 'application/octet-stream'),
        label: uploadLabel.trim() || uploadFile.name,
        onProgress: setNewUploadPct,
      });
      setRecords((prev) => {
        const rest = prev.filter((r) => r.id !== saved.id);
        return [...rest, saved].sort((a, b) => a.fileName.localeCompare(b.fileName));
      });
      setUploadFile(null);
      setUploadLabel('');
      setNewUploadPct(0);
      showToast('Uploaded to Firebase Storage! URL is ready to use.', 'success');
    } catch (err) {
      setStorageError(formatStorageError(err));
    } finally {
      setUploadingNew(false);
    }
  };

  const handleDeleteRecord = async (rec: PublicMediaUrlRecord) => {
    setBusyId(rec.id);
    setStorageError(null);
    try {
      await deletePublicAssetFromFirebaseStorage(rec);
      setRecords((prev) => prev.filter((r) => r.id !== rec.id));
      showToast('Removed from Firebase Storage.', 'success');
    } catch (err) {
      setStorageError(formatStorageError(err));
    } finally {
      setBusyId(null);
    }
  };

  const consoleStorageUrl = `https://console.firebase.google.com/project/${encodeURIComponent(firebaseConfigStatus.projectId)}/storage`;

  return (
    <section className="bg-white border-2 border-blue-200 rounded-2xl p-6 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-[#0B1F3A]">
            <CloudUpload className="w-5 h-5 text-blue-700" />
            <h2 className="font-display text-lg font-bold">
              Firebase Storage Media Library (Unlimited Heavy Assets)
            </h2>
          </div>
          <p className="text-xs text-slate-600 max-w-2xl">
            Store textbooks, LBA PDFs, images, audio, and certificates in Firebase Storage instead of inside the app build so you can add unlimited Classes 1–8 content while keeping publishing well under 250 MB.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void copyText('rules', PUBLIC_STORAGE_RULES_SNIPPET, 'storage.rules copied!')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            {copiedKey === 'rules' ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>Copy storage.rules</span>
          </button>
          <a
            href={consoleStorageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-blue-200 bg-blue-50 text-xs font-semibold text-blue-800 hover:bg-blue-100"
          >
            <span>Open Firebase Storage</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <button
            type="button"
            disabled={loading}
            onClick={() => void loadRecords(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Status KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <p className="text-[11px] font-semibold text-slate-500 flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5" /> Storage Bucket
          </p>
          <p className="mt-1 font-mono text-xs font-bold text-[#0B1F3A] truncate">
            {firebaseConfigStatus.storageBucket || 'Not configured'}
          </p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
          <p className="text-[11px] font-semibold text-emerald-700">Migrated Built-in Assets</p>
          <p className="mt-1 text-xl font-bold text-emerald-900">
            {migratedCount} / {LOCAL_PUBLIC_ASSETS.length}
          </p>
        </div>
        <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5">
          <p className="text-[11px] font-semibold text-blue-700 flex items-center gap-1.5">
            <HardDrive className="w-3.5 h-3.5" /> Total Stored in Cloud
          </p>
          <p className="mt-1 text-xl font-bold text-[#0B1F3A]">
            {formatBytesCompact(totalCloudBytes)} ({records.length} files)
          </p>
        </div>
      </div>

      {storageError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-800 leading-relaxed">
          {storageError}
        </div>
      )}

      {/* Upload New Resource Directly to Firebase Storage */}
      <form
        onSubmit={handleUploadNewFile}
        className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3"
      >
        <div>
          <h3 className="text-sm font-bold text-[#0B1F3A]">
            Upload New Resource Directly to Firebase Storage
          </h3>
          <p className="text-[11px] text-slate-600">
            Future PDFs, images, audio, and certificates uploaded here never increase the 250 MB app build size.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-3">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
            <select
              value={uploadGroup}
              onChange={(e) => setUploadGroup(e.target.value as PublicAssetGroup)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
            >
              <option value="textbooks">Textbooks (PDF)</option>
              <option value="lba">LBA Workbooks (PDF)</option>
              <option value="images">Images (PNG/JPG/WebP)</option>
              <option value="audio">Audio (MP3/WAV/OGG)</option>
              <option value="certificates">Certificates</option>
              <option value="resources">Other Resources</option>
            </select>
          </div>
          <div className="md:col-span-3">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Label (Optional)</label>
            <input
              type="text"
              value={uploadLabel}
              onChange={(e) => setUploadLabel(e.target.value)}
              placeholder="e.g. Class 2 English Part 1"
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
            />
          </div>
          <div className="md:col-span-4">
            <label className="block text-xs font-semibold text-slate-700 mb-1">File (up to 150 MB)</label>
            <input
              type="file"
              accept="application/pdf,image/png,image/jpeg,image/webp,image/gif,audio/mpeg,audio/wav,audio/ogg,audio/mp4"
              onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
              className="w-full text-xs text-slate-700 file:mr-2 file:rounded-lg file:border-0 file:bg-blue-100 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-blue-800 hover:file:bg-blue-200"
            />
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={uploadingNew || !uploadFile}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
            >
              {uploadingNew ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <CloudUpload className="w-3.5 h-3.5" />
              )}
              <span>{uploadingNew ? `${newUploadPct}%` : 'Upload'}</span>
            </button>
          </div>
        </div>
      </form>

      {/* One-Click Migration of Current Bundled Assets */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-[#0B1F3A]">
              Migrate Current Bundled Assets to Firebase Storage
            </h3>
            <p className="text-[11px] text-slate-600">
              Once all {LOCAL_PUBLIC_ASSETS.length} files show <strong>In Cloud</strong>, the app loads them from Firebase Storage automatically — then the local PDF copies can be removed to shrink the build from 120 MB to ~35 MB.
            </p>
          </div>
          <button
            type="button"
            disabled={migratingAll || Boolean(busyId) || migratedCount === LOCAL_PUBLIC_ASSETS.length}
            onClick={() => void handleMigrateAllPending()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 disabled:opacity-50 cursor-pointer shrink-0"
          >
            {migratingAll ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <CloudUpload className="w-3.5 h-3.5" />
            )}
            <span>
              {migratingAll
                ? 'Uploading...'
                : migratedCount === LOCAL_PUBLIC_ASSETS.length
                  ? 'All Migrated'
                  : `Upload All Pending (${LOCAL_PUBLIC_ASSETS.length - migratedCount})`}
            </span>
          </button>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-xl max-h-96 overflow-y-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500 border-b border-slate-200 sticky top-0">
              <tr>
                <th className="py-2.5 px-3 font-semibold">Resource</th>
                <th className="py-2.5 px-3 font-semibold">Category</th>
                <th className="py-2.5 px-3 font-semibold">Status</th>
                <th className="py-2.5 px-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {LOCAL_PUBLIC_ASSETS.map((entry) => {
                const uploaded = recordsByLocalPath.get(entry.localPath);
                const isBusy = busyId === entry.id;
                const pct = progressById[entry.id];
                return (
                  <tr key={entry.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-3">
                      <p className="font-semibold text-[#0B1F3A]">{entry.label}</p>
                      <p className="font-mono text-[10px] text-slate-500 truncate max-w-xs">
                        {entry.fileName}
                      </p>
                    </td>
                    <td className="py-2.5 px-3 capitalize text-slate-600">{entry.assetGroup}</td>
                    <td className="py-2.5 px-3">
                      {uploaded ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          In Cloud ({formatBytesCompact(uploaded.sizeBytes)})
                        </span>
                      ) : isBusy ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-blue-700">
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          Uploading {pct ?? 0}%
                        </span>
                      ) : (
                        <span className="font-semibold text-amber-700">Local only</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      {uploaded ? (
                        <button
                          type="button"
                          onClick={() => void copyText(uploaded.id, uploaded.downloadUrl, 'Cloud URL copied!')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          {copiedKey === uploaded.id ? (
                            <Check className="w-3 h-3 text-emerald-600" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          <span>Copy URL</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={migratingAll || Boolean(busyId)}
                          onClick={() => void migrateOne(entry)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 text-white text-[11px] font-semibold hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
                        >
                          <CloudUpload className="w-3 h-3" />
                          <span>Upload</span>
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Custom Uploaded Cloud Assets List */}
      {customUploadedRecords.length > 0 && (
        <div className="space-y-2 border-t border-slate-100 pt-4">
          <h3 className="text-sm font-bold text-[#0B1F3A]">
            Additional Cloud Resources ({customUploadedRecords.length})
          </h3>
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl">
            {customUploadedRecords.map((rec) => (
              <div
                key={rec.id}
                className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-[#0B1F3A] truncate">
                    {rec.label || rec.fileName}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {rec.assetGroup} · {formatBytesCompact(rec.sizeBytes)}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => void copyText(rec.id, rec.downloadUrl, 'Cloud URL copied!')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    {copiedKey === rec.id ? (
                      <Check className="w-3 h-3 text-emerald-600" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    <span>Copy URL</span>
                  </button>
                  <button
                    type="button"
                    disabled={busyId === rec.id}
                    onClick={() => void handleDeleteRecord(rec)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-red-200 bg-red-50 text-[11px] font-semibold text-red-700 hover:bg-red-100 cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
