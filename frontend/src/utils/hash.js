/**
 * Generates a deterministic 32-bit integer hash from a string.
 * @param {string} str - Input string to hash.
 * @returns {number} 32-bit integer hash value.
 */
export const getHashCode = (str) => {
  let hash = 0;
  if (!str || str.length === 0) return hash;
  for (let i = 0; i < str.length; i++) {
    const chr = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + chr;
    hash |= 0; // Convert to 32-bit integer
  }
  return hash;
};
