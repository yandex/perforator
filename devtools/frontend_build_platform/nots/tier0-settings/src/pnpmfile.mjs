import fs from "node:fs";
import path from "node:path";

// Platform hooks shared by every project in one mount.
// pnpm 12.23 hashes local pnpmfiles only; a global-only hook has this stable checksum.
const GLOBAL_ONLY_CHECKSUM = "sha256-47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU=";

function sameOverrideTarget(raw, resolved) {
    try {
        if (fs.existsSync(raw) && fs.existsSync(resolved)) {
            return fs.realpathSync.native(raw) === fs.realpathSync.native(resolved);
        }
        // Unused overrides may be absent from the build graph. Only accept a missing
        // leaf under the same physical parent, never a dangling link.
        const parent = path.dirname(raw);
        const resolvedParent = path.dirname(resolved);
        if (
            path.basename(raw) !== path.basename(resolved) ||
            !fs.existsSync(parent) ||
            !fs.existsSync(resolvedParent) ||
            fs.realpathSync.native(parent) !== fs.realpathSync.native(resolvedParent) ||
            !fs.statSync(resolvedParent).isDirectory()
        ) {
            return false;
        }
        return !fs.lstatSync(resolved, { throwIfNoEntry: false });
    } catch {
        // If metadata is inaccessible, leave the original specifier for pnpm.
        return false;
    }
}

// Normalize only spelling changes that preserve the actual filesystem target.
// Each pnpm hook invocation has its own process, so normalize config and lockfiles
// independently; pnpm still compares their effective overrides afterwards.
function normalizeOverrides(overrides, directory) {
    return Object.fromEntries(
        Object.entries(overrides).map(([selector, specifier]) => {
            // Older hooks omitted ./ before hidden names and the trailing slash after .. in file: paths.
            const match = /^(file:)(\..*)$/.exec(specifier) ?? /^(workspace:)(\.\.?\/.*)$/.exec(specifier);
            if (!match) return [selector, specifier];
            const resolved = path.resolve(directory, match[2]);
            const target = path.relative(directory, resolved);
            const normalized = target === ".." ? "../" : target.startsWith("../") ? target : `./${target}`;
            if (normalized === match[2] || !sameOverrideTarget(`${directory}${path.sep}${match[2]}`, resolved)) {
                return [selector, specifier];
            }
            return [selector, match[1] + normalized];
        })
    );
}

export const hooks = {
    updateConfig(config) {
        if (!config.overrides) return config;
        return { ...config, overrides: normalizeOverrides(config.overrides, config.lockfileDir ?? config.dir) };
    },
    preResolution({ wantedLockfile, currentLockfile, lockfileDir }) {
        // Old source lockfiles predate the platform hook. Bridge only a missing field,
        // in memory; pnpm writes it normally when the user updates their lockfile.
        // User pnpmfiles produce a different checksum and still require a lockfile update.
        for (const lockfile of [wantedLockfile, currentLockfile]) {
            if (!lockfile) continue;
            if (lockfile.overrides) {
                lockfile.overrides = normalizeOverrides(lockfile.overrides, lockfileDir);
            }
            if (lockfile.lockfileVersion !== undefined && lockfile.pnpmfileChecksum === undefined) {
                lockfile.pnpmfileChecksum = GLOBAL_ONLY_CHECKSUM;
            }
        }
    },
};
