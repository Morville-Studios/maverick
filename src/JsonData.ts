/** Require JSON data so a memory checkpoint matches the same save after a restart. */
export function copyJsonData<T>(value: T): T {
  return JSON.parse(JSON.stringify(value, function(key, item) {
    const original = this[key];
    if (item === null && original === null) return item;
    if (typeof item === 'string' || typeof item === 'boolean' || Number.isFinite(item)) {
      if (item === original) return item;
    } else if (item && typeof item === 'object' && item === original &&
        (Array.isArray(item) || Object.getPrototypeOf(item) === Object.prototype || Object.getPrototypeOf(item) === null)) {
      return item;
    }
    throw new TypeError('Expected plain JSON data');
  }));
}
