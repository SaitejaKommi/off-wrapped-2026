export const YEAR = 2026;
export const ORG = 'openfoodfacts';
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MONTHS_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// The main projects (team stats and rank are computed on these).
export const REPO_LABELS: Record<string, string> = {
  'openfoodfacts-server': 'Server',
  'openfoodfacts-explorer': 'Explorer',
  'smooth-app': 'Smoothie app',
  'open-prices': 'Open Prices',
  'search-a-licious': 'Search-a-licious',
  'openfoodfacts-js': 'JS SDK',
  robotoff: 'Robotoff',
  'openfoodfacts-infrastructure': 'Infrastructure',
  'openfoodfacts-python': 'Python SDK',
};

export const isBot = (login: string) => /bot$/i.test(login) || /\[bot\]/i.test(login);
