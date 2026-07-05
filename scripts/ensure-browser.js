/**
 * Postinstall helper — prints Chrome/Chromium setup instructions.
 * This package uses puppeteer-core + @sparticuz/chromium for serverless,
 * so no bundled browser download is needed.
 *
 * Local dev: run `npx puppeteer browsers install chrome`
 *            or set PUPPETEER_EXECUTABLE_PATH to your Chrome binary.
 * Vercel/Serverless: auto-detected via @sparticuz/chromium.
 */
const CYAN = '\x1b[36m';
const GREEN = '\x1b[32m';
const YELLOW = '\x1b[33m';
const RESET = '\x1b[0m';

console.log(`\n${CYAN}━━━ DESIGN.md Extractor — Browser Setup${RESET}`);
console.log(`\n  ${GREEN}✓${RESET} puppeteer-core + @sparticuz/chromium ready`);

const hasChromePath = !!process.env.PUPPETEER_EXECUTABLE_PATH;
if (hasChromePath) {
  console.log(`  ${GREEN}✓${RESET} PUPPETEER_EXECUTABLE_PATH is set`);
} else {
  console.log(`\n  ${YELLOW}→${RESET} For ${CYAN}local dev${RESET}, install a browser:`);
  console.log(`     ${YELLOW}npx puppeteer browsers install chrome${RESET}`);
  console.log(`     or set: ${YELLOW}export PUPPETEER_EXECUTABLE_PATH=/Applications/Google\\ Chrome.app/Contents/MacOS/Google Chrome${RESET}`);
  console.log(`\n  ${YELLOW}→${RESET} For ${CYAN}Vercel / AWS Lambda${RESET}, no action needed —`);
  console.log(`     @sparticuz/chromium provides the browser at runtime.\n`);
}
