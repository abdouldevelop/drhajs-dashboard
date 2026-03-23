/**
 * Utilitaires pour extraire les données des réponses API
 * Gère les différents formats de réponse possibles
 */

/**
 * Extrait un tableau de données d'une réponse API
 * @param {*} response - Réponse de l'API
 * @param {string} dataKey - Clé optionnelle pour trouver les données (ex: 'agents', 'absents')
 * @returns {Array} - Tableau de données extraites
 */
export function extractArray(response, dataKey = null) {
  console.log(`🔍 extractArray called with dataKey: "${dataKey}"`, {
    hasResponse: !!response,
    responseType: typeof response,
    isArray: Array.isArray(response)
  });

  if (!response) {
    console.warn('⚠️ extractArray: response is null or undefined');
    return [];
  }

  // Si une clé spécifique est fournie (ex: 'agents', 'absents', 'retards', 'directions')
  if (dataKey && response[dataKey]) {
    // Format spécial pour directions: { directions: { success: true, data: { par_direction: [...] } } }
    if (dataKey === 'directions' && response[dataKey].data?.par_direction && Array.isArray(response[dataKey].data.par_direction)) {
      console.log(`✅ extractArray: found ${dataKey}.data.par_direction array, length:`, response[dataKey].data.par_direction.length);
      return response[dataKey].data.par_direction;
    }

    // Format: { agents: { success: true, data: [...] } }
    if (response[dataKey].data && Array.isArray(response[dataKey].data)) {
      console.log(`✅ extractArray: found ${dataKey}.data array, length:`, response[dataKey].data.length);
      return response[dataKey].data;
    }

    // Format: { agents: [...] }
    if (Array.isArray(response[dataKey])) {
      console.log(`✅ extractArray: found ${dataKey} array, length:`, response[dataKey].length);
      return response[dataKey];
    }
  }

  // Format global pour par_direction (sans clé spécifique)
  if (response.data?.par_direction && Array.isArray(response.data.par_direction)) {
    console.log('✅ extractArray: found data.par_direction array, length:', response.data.par_direction.length);
    return response.data.par_direction;
  }

  // Format: { success: true, data: [...] }
  if (response.success && Array.isArray(response.data)) {
    console.log('✅ extractArray: found success + data array, length:', response.data.length);
    return response.data;
  }

  // Format: { data: [...] }
  if (Array.isArray(response.data)) {
    console.log('✅ extractArray: found data array, length:', response.data.length);
    return response.data;
  }

  // Format: [...]
  if (Array.isArray(response)) {
    console.log('✅ extractArray: response is array, length:', response.length);
    return response;
  }

  console.warn('⚠️ extractArray: no array found, returning empty array');
  return [];
}

/**
 * Extrait un objet de données d'une réponse API
 * @param {*} response - Réponse de l'API
 * @param {string} dataKey - Clé optionnelle pour trouver les données (ex: 'stats', 'global')
 * @returns {Object|null} - Objet de données extrait
 */
export function extractObject(response, dataKey = null) {
  console.log(`🔍 extractObject called with dataKey: "${dataKey}"`, {
    hasResponse: !!response,
    responseType: typeof response,
    isArray: Array.isArray(response)
  });

  if (!response) {
    console.warn('⚠️ extractObject: response is null or undefined');
    return null;
  }

  // Si une clé spécifique est fournie
  if (dataKey && response[dataKey]) {
    // Format: { stats: { success: true, data: { global: {...} } } }
    if (response[dataKey].data && response[dataKey].data.global) {
      console.log(`✅ extractObject: found ${dataKey}.data.global object`);
      return response[dataKey].data.global;
    }

    // Format: { stats: { data: {...} } }
    if (response[dataKey].data && typeof response[dataKey].data === 'object') {
      console.log(`✅ extractObject: found ${dataKey}.data object`);
      return response[dataKey].data;
    }

    // Format: { stats: {...} }
    if (typeof response[dataKey] === 'object' && !Array.isArray(response[dataKey])) {
      console.log(`✅ extractObject: found ${dataKey} object`);
      return response[dataKey];
    }
  }

  // Format: { success: true, data: { global: {...} } }
  if (response.success && response.data && response.data.global) {
    console.log('✅ extractObject: found success + data.global object');
    return response.data.global;
  }

  // Format: { data: { global: {...} } }
  if (response.data && response.data.global) {
    console.log('✅ extractObject: found data.global object');
    return response.data.global;
  }

  // Format: { success: true, data: {...} }
  if (response.success && response.data && typeof response.data === 'object') {
    console.log('✅ extractObject: found success + data object');
    return response.data;
  }

  // Format: { data: {...} }
  if (response.data && typeof response.data === 'object' && !Array.isArray(response.data)) {
    console.log('✅ extractObject: found data object');
    return response.data;
  }

  // Format: {...} direct
  if (typeof response === 'object' && !Array.isArray(response)) {
    console.log('✅ extractObject: using response as-is');
    return response;
  }

  console.warn('⚠️ extractObject: no object found, returning null');
  return null;
}
