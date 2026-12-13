/**
 * Match the PHP versions declared by test_case! in tests/mod.rs.
 * @param {string} runner
 * @returns {(caseName: string) => string}
 */
export function createPhpVersionResolver(runner) {
	const versions = new Map();
	const pattern = /^test_case!\(\s*(\w+)\s*,\s*PHPVersion::PHP(\d)(\d)\s*,?\s*\);/gm;
	for (const [, name, major, minor] of runner.matchAll(pattern)) {
		versions.set(name, major + "." + minor);
	}
	return (caseName) => versions.get(caseName) ?? "8.4";
}

/**
 * Convert snake_case to kebab-case.
 * @param {string} str
 * @returns {string}
 */
function toKebabCase(str) {
	return str.replace(/_/g, "-");
}

/**
 * Convert Rust enum variant casing to kebab-case for wasm-facing settings values.
 * @param {string} str
 * @returns {string}
 */
function toEnumKebabCase(str) {
	return str
		.replace(/([a-z0-9])([A-Z])/g, "$1-$2")
		.replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
		.toLowerCase();
}

/**
 * Parse Rust FormatSettings struct from string.
 * @param {string} content
 * @returns {any}
 */
export function parseSettings(content) {
	const trimmed = content.trim();

	// A fixture can use a preset directly or inherit it with Rust's struct update syntax.
	const preset = trimmed.match(/(?:^|\.\.)\s*mago_formatter::presets::FormatterPreset::(\w+)\.settings\(\)/);
	const json = preset ? { preset: preset[1].toLowerCase() } : {};

	const openBrace = trimmed.indexOf("{");
	const closeBrace = trimmed.lastIndexOf("}");

	if (openBrace === -1 || closeBrace === -1 || closeBrace <= openBrace) {
		return json;
	}

	const body = trimmed.slice(openBrace + 1, closeBrace);
	const parts = body.split(",");

	for (const part of parts) {
		let partTrimmed = part.trim();
		// Remove comments
		const commentIndex = partTrimmed.indexOf("//");
		if (commentIndex !== -1) {
			partTrimmed = partTrimmed.slice(0, commentIndex).trim();
		}

		if (!partTrimmed || partTrimmed.startsWith("..")) continue;

		const colonIndex = partTrimmed.indexOf(":");
		if (colonIndex === -1) continue;

		const key = toKebabCase(partTrimmed.slice(0, colonIndex).trim());
		let value = partTrimmed.slice(colonIndex + 1).trim();

		if (!key || !value) continue;

		if (value === "true") json[key] = true;
		else if (value === "false") json[key] = false;
		else if (!isNaN(Number(value))) json[key] = Number(value);
		else if (key === "sort-uses" && value === "SortUses::default()") {
			json[key] = true;
		} else if (key === "sort-uses") {
			const sortOrderMatch = value.match(/^SortUses\(SortOrder::(\w+)\)$/);
			json[key] = sortOrderMatch ? toEnumKebabCase(sortOrderMatch[1]) : value;
		} else if (value.includes("::")) {
			const enumValue = value.split("::").pop().trim();
			json[key] = key === "attributes-order" ? toEnumKebabCase(enumValue) : enumValue;
		} else json[key] = value.replace(/^['"]|['"]$/g, ""); // Remove quotes if present
	}

	return json;
}
