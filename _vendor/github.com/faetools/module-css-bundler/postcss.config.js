// NOTE
// If you get errors such as "Error: Cannot find module 'cssnano'", do the following:
// npm install cssnano
//
// Also, if you are on Windows, the path variables might not be set.
// Check:
// npm root -g
// and set that to NODE_PATH in your path variables.
// You will probably require a reboot for it to take effect.

// We are collecting all the whitelists from the repository and its vendored modules.

const fs = require('fs');
const path = require('path');

// Initialize the whitelists array with the hugo stats file
const whitelists = [ './hugo_stats.json' ];

// File pattern to look for
const filePattern = 'config/_default/postcss-whitelist.json';

// Function to check for the whitelist file and add it to the array
function checkAndAddWhitelist(repoDir) {
	const whitelist = path.join(repoDir, filePattern);
	if (fs.existsSync(whitelist)) {
		whitelists.push(whitelist);
	}
}

// Function to recursively traverse directories and find whitelist files.
function checkAndAddWhitelistAtDepth(baseDir, currentDepth) {
	if (currentDepth === 0) {
		checkAndAddWhitelist(baseDir);
		return;
	}

	if (fs.existsSync(baseDir)) {
		fs.readdirSync(baseDir).forEach((entry) => {
			const entryPath = path.join(baseDir, entry);
			if (fs.statSync(entryPath).isDirectory()) {
				checkAndAddWhitelistAtDepth(entryPath, currentDepth - 1);
			}
		});
	}
}

// Base directory from which to start the search
var baseDir = './';

// Check the current repository.
checkAndAddWhitelist(baseDir);

// If this is an example site, check the parent repository.
if (path.basename(__dirname) === 'exampleSite') {
	baseDir = '../';
	checkAndAddWhitelist(baseDir);
}

// Check vendored modules.
const vendorDir = path.join(baseDir, '_vendor');
if (fs.existsSync(vendorDir)) {
	checkAndAddWhitelistAtDepth(vendorDir, 3);
}

module.exports = {
	plugins: {
		// tree shaking: remove all unneeded css rules
		'@fullhuman/postcss-purgecss': {
			content: whitelists,
			defaultExtractor: (content) => {
				let els = JSON.parse(content).htmlElements;
				return [].concat(els.tags, els.classes, els.ids);
			},
		},

		"postcss-css-variables": {},

		// use the contrast() function anywhere and get contrasting color
		"postcss-contrast": {},

		// add needed fonts, i.e. links to Google fonts
		'postcss-font-magician': {},

		// add `font-display: swap;` to fonts as recommended by Google
		// https://web.dev/font-display/
		'postcss-font-display': { display: 'swap', replace: false },

		// TODO find a way to generate pngs from svg to use as fallback, similar to:
		// https://github.com/justim/postcss-svg-fallback

		// optimize as much as possible
		cssnano: {
			preset: 'advanced',
		},

		// consider https://www.rucksackcss.org/docs/
		// - Font Src Expansion
		// - also does autoprefixing
		// - easy easing
		// - Quantity Pseudo-Selectors: :at-least(3), :between(2,4)

		// consider https://github.com/yunusga/postcss-momentum-scrolling
		// - momentum style scrolling behavior

		// add prefixes *after* optimization (so they don't get removed by css nano)
		autoprefixer: {
			overrideBrowserslist: [ 'last 4 version' ],
		},
	},
};
