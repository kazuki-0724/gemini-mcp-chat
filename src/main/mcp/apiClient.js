const JSON_PLACEHOLDER_BASE_URL = 'https://jsonplaceholder.typicode.com';
const ZIPCLOUD_BASE_URL = 'https://zipcloud.ibsnet.co.jp/api';

/**
 * 外部APIとの通信を管理するクライアント
 */
async function fetchExternalData(baseurl, endpoint, options = {}) {
  const url = `${baseurl}${endpoint}`;
  console.log(`[API Client] Requesting: ${url}`);

  try {
    const response = await fetch(url, {
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`[API Client] Error fetching from ${url}:`, error);
    return { error: error.message };
  }
}

/**
 * 具体的なユースケースに応じた関数を定義
 */
async function getTodoTask(id) {
  return await fetchExternalData(JSON_PLACEHOLDER_BASE_URL, `/todos/${id}`);
}

async function getUserProfile(id) {
  return await fetchExternalData(JSON_PLACEHOLDER_BASE_URL, `/users/${id}`);
}

async function getAddressByZipcode(zipcode) {
  return await fetchExternalData(ZIPCLOUD_BASE_URL, `/search?zipcode=${zipcode}`);
}


module.exports = {
  getTodoTask,
  getUserProfile,
  getAddressByZipcode
};