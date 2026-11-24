let pendingResumeFile: File | null = null;

export function setPendingResumeFile(file: File) {
  pendingResumeFile = file;
}

export function consumePendingResumeFile(): File | null {
  const file = pendingResumeFile;
  pendingResumeFile = null;
  return file;
}