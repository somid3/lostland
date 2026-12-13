/**
 * Where Lostland's source code can be downloaded — the GitHub repository,
 * a ZIP of its main branch, and the license file.
 *
 * The code is under the GNU AGPL-3.0. Its section 13 asks anyone who runs a
 * CHANGED copy for others to offer that changed code to its visitors: if you
 * host a modified Lostland, point SOURCE_REPO_URL at your own repository
 * (and the branch below at the one you deploy).
 *
 * Pure constants and helpers, no React.
 */

/** The public repository. */
export const SOURCE_REPO_URL = 'https://github.com/somid3/lostland';

/** The branch the site is built from. */
export const SOURCE_BRANCH = 'main';

/** A ZIP of that branch, straight from GitHub. */
export const SOURCE_ZIP_URL = `${SOURCE_REPO_URL}/archive/refs/heads/${SOURCE_BRANCH}.zip`;

/** The license text (GNU AGPL-3.0). */
export const SOURCE_LICENSE_URL = `${SOURCE_REPO_URL}/blob/${SOURCE_BRANCH}/LICENSE`;

/** The repository address without its scheme, to show as text. */
export const SOURCE_REPO_LABEL = SOURCE_REPO_URL.replace(/^https?:\/\//, '');
