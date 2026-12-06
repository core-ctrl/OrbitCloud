import { zip, type Zippable } from "fflate";
import { UPLOAD_CAPS } from "./orbit-api";

export interface PreparedFolderZip {
  blob: Blob;
  archiveName: string;
  clientFileCount: number;
  clientFolderCount: number;
  uncompressedBytes: number;
  compressedBytes: number;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function normalizeRelativePath(rawPath: string): string {
  const normalized = rawPath.replace(/\\/g, "/").replace(/^\/+/, "");
  const parts = normalized.split("/").filter(Boolean);
  if (parts.length === 0) {
    throw new Error("Encountered an empty file path in selection.");
  }
  for (const part of parts) {
    if (part === "." || part === ".." || part.includes(":")) {
      throw new Error(`Invalid path segment detected: "${rawPath}"`);
    }
  }
  return parts.join("/");
}

export async function buildZipFromFolderFiles(
  fileList: FileList
): Promise<PreparedFolderZip> {
  const files = Array.from(fileList);
  if (files.length === 0) {
    throw new Error("No files found in the selected folder.");
  }
  if (files.length > UPLOAD_CAPS.maxFiles) {
    throw new Error(
      `Selected folder contains ${files.length} files, exceeding the ${UPLOAD_CAPS.maxFiles} file limit.`
    );
  }

  const rawPaths = files.map((file) =>
    normalizeRelativePath(file.webkitRelativePath || file.name)
  );

  // Strip shared top-level folder prefix from webkitRelativePath so root files
  // (e.g. Dockerfile, package.json) land at the archive root.
  const firstSegments = new Set(rawPaths.map((p) => p.split("/")[0]));
  const hasSharedRoot =
    firstSegments.size === 1 && rawPaths.every((p) => p.includes("/"));
  const rootName = hasSharedRoot ? rawPaths[0].split("/")[0] : "source";

  const entries: Zippable = {};
  const folderSet = new Set<string>();
  let uncompressedBytes = 0;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const relPath = hasSharedRoot
      ? rawPaths[i].slice(rootName.length + 1)
      : rawPaths[i];

    const segments = relPath.split("/").filter(Boolean);
    if (segments.length === 0) continue;
    if (segments.length > UPLOAD_CAPS.maxDepth) {
      throw new Error(
        `Path "${relPath}" exceeds maximum folder depth (${UPLOAD_CAPS.maxDepth}).`
      );
    }
    if (file.size > UPLOAD_CAPS.maxSingleFileBytes) {
      throw new Error(
        `File "${relPath}" (${formatBytes(file.size)}) exceeds the ${formatBytes(UPLOAD_CAPS.maxSingleFileBytes)} single-file limit.`
      );
    }

    uncompressedBytes += file.size;
    if (uncompressedBytes > UPLOAD_CAPS.maxUncompressedBytes) {
      throw new Error(
        `Total uncompressed size exceeds the ${formatBytes(UPLOAD_CAPS.maxUncompressedBytes)} limit.`
      );
    }

    for (let d = 1; d < segments.length; d++) {
      folderSet.add(segments.slice(0, d).join("/"));
    }

    const buffer = new Uint8Array(await file.arrayBuffer());
    entries[relPath] = buffer;
  }

  const zippedBytes = await new Promise<Uint8Array>((resolve, reject) => {
    zip(entries, { level: 6 }, (err, data) => {
      if (err) reject(err);
      else resolve(data);
    });
  });

  if (zippedBytes.byteLength > UPLOAD_CAPS.maxCompressedBytes) {
    throw new Error(
      `Compressed archive (${formatBytes(zippedBytes.byteLength)}) exceeds the ${formatBytes(UPLOAD_CAPS.maxCompressedBytes)} upload limit.`
    );
  }

  const copy = new Uint8Array(zippedBytes.byteLength);
  copy.set(zippedBytes);
  const blob = new Blob([copy.buffer], { type: "application/zip" });

  return {
    blob,
    archiveName: `${rootName}.zip`,
    clientFileCount: Object.keys(entries).length,
    clientFolderCount: folderSet.size,
    uncompressedBytes,
    compressedBytes: blob.size,
  };
}

export function validateExistingZipFile(file: File): void {
  if (!file.name.toLowerCase().endsWith(".zip")) {
    throw new Error("Only .zip archives are supported.");
  }
  if (file.size === 0) {
    throw new Error("Selected .zip file is empty.");
  }
  if (file.size > UPLOAD_CAPS.maxCompressedBytes) {
    throw new Error(
      `Archive (${formatBytes(file.size)}) exceeds the ${formatBytes(UPLOAD_CAPS.maxCompressedBytes)} upload limit.`
    );
  }
}
