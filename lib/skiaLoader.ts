export async function loadSkia(): Promise<void> {
  // No-op on native platforms (iOS/Android)
  return Promise.resolve();
}
