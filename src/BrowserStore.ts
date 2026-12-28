export function openBrowserStore(name: string, store: string): Promise<IDBDatabase> {
  return new Promise((resolve,reject) => {
    const request = indexedDB.open(name,1);
    let blocked = false;
    request.onblocked = () => { blocked = true; reject(Error('Browser store blocked')); };
    request.onerror = () => reject(request.error);
    request.onupgradeneeded = () => request.result.createObjectStore(store);
    request.onsuccess = () => {
      const db = request.result;
      if (blocked) db.close();
      else {
        db.onversionchange = () => db.close();
        resolve(db);
      }
    };
  });
}
