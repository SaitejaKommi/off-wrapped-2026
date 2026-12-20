export const YEAR = 2026;
export const ORG = 'openfoodfacts';
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MONTHS_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// Display names. Stats cover every repo of the org; repos not listed here show their repo name.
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
  'openfoodfacts-dart': 'Dart SDK',
  'openfoodfacts-webcomponents': 'Web components',
  'hunger-games': 'Hunger Games',
  'score-my-recipe': 'Score my recipe',
  'openfoodfacts-web': 'Website',
  'openfoodfacts-query': 'Query',
  'openfoodfacts-exports': 'Exports',
  nutripatrol: 'Nutripatrol',
  'taxonomy-editor': 'Taxonomy editor',
  folksonomy_api: 'Folksonomy',
};

// Repos shown together as one project, under the first repo's label. Other repos are a project of their own.
const PROJECTS: string[][] = [
  ['open-prices', 'open-prices-frontend'],
  ['nutripatrol', 'nutripatrol-frontend'],
  ['smooth-app', 'smooth-app_assets', 'smooth-app_fastlane-descriptions', 'smooth_app_plugins_fork'],
  ['folksonomy_api', 'folksonomy_engine', 'folksonomy_mobile_experiment'],
  ['recipe-estimator', 'recipe-estimator-metrics'],
];
const PROJECT_OF: Record<string, string> = Object.fromEntries(PROJECTS.flatMap((repos) => repos.map((r) => [r, repos[0]])));
export const projectOf = (repo: string) => PROJECT_OF[repo] ?? repo;

export const isBot = (login: string) => /bot$/i.test(login) || /\[bot\]/i.test(login);
