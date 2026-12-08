import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
    testDir: 'e2e',
    testMatch: 'json.spec.ts',
    outputDir: 'test-results/json',
    workers: 1,
    timeout: 30_000,
    reporter: [['list']],
    use: { trace: 'retain-on-failure' },
    projects: [
        { name: 'json-chromium', use: { ...devices['Desktop Chrome'] } },
        { name: 'json-firefox', use: { ...devices['Desktop Firefox'] } },
    ],
});
