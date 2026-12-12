import { emptyData } from './model';
let database;
function openDatabase() {
  if (!database) database = new Promise((resolve, reject) => {
    const request = indexedDB.open('campus-stage-mock-v1', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('app');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new Error('브라우저 저장소를 열 수 없습니다. 저장소 사용 권한을 확인해 주세요.'));
  });
  return database;
}
export async function transact(change) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('app', change ? 'readwrite' : 'readonly');
    const store = tx.objectStore('app');
    const request = store.get('data');
    let result, failure;
    request.onsuccess = () => {
      try {
        result = request.result || emptyData();
        if (change) { result = change(result); store.put(result, 'data'); }
      } catch (error) { failure = error; tx.abort(); }
    };
    tx.oncomplete = () => resolve(result);
    tx.onabort = tx.onerror = () => reject(failure || new Error('저장하지 못했습니다. 저장 공간을 확인한 후 다시 시도해 주세요.'));
  });
}
export async function readPoster(file) {
  if (!file || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('JPG, PNG, WebP 사진을 선택해 주세요.');
  if (file.size > 10 * 1024 * 1024) throw new Error('사진은 10MB 이하로 선택해 주세요.');
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale); canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d'); ctx.fillStyle = '#f2f0e9'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height); bitmap.close();
  return canvas.toDataURL('image/jpeg', 0.82);
}
