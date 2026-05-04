const { test, expect } = require("@playwright/test");

const NEGATIVE_CASES = [
  { name: "Empty input", input: "" },
  { name: "Only spaces", input: "     " },
  { name: "Only tabs and newlines", input: "\t\t\n\n" },
  { name: "Very long repeated latin string", input: "abc ".repeat(6000) },
  { name: "Very long Sinhala-like string", input: "සිංහල ".repeat(5000) },
  { name: "Numeric only", input: "1234567890" },
  { name: "Decimal numbers only", input: "12.34 56.78" },
  { name: "Negative numbers and symbols", input: "-1 -200 -3000" },
  { name: "Email formats", input: "user@example.com test.email+1@domain.lk" },
  { name: "URL formats", input: "https://example.com/test?x=1&y=2" },
  { name: "Mixed URL and Sinhala", input: "https://site.lk සිංහල test" },
  { name: "SQL injection basic", input: "' OR '1'='1" },
  { name: "SQL injection union", input: "' UNION SELECT * FROM users --" },
  { name: "XSS script tag", input: "<script>alert('xss')</script>" },
  { name: "XSS image onerror", input: "<img src=x onerror=alert(1)>" },
  { name: "HTML markup only", input: "<div><p>markup</p></div>" },
  { name: "Command injection style", input: "test && rm -rf / || echo hacked" },
  { name: "Path traversal style", input: "../../../../../etc/passwd" },
  { name: "JSON payload", input: "{\"name\":\"test\",\"admin\":true}" },
  { name: "XML payload", input: "<root><item>data</item></root>" },
  { name: "YAML payload", input: "name: test\nadmin: true\nroles:\n  - user" },
  { name: "Regex metacharacters", input: ".*+?^${}()|[]\\\\" },
  { name: "Single quote heavy", input: "''''''''''''''''''''''''''''''''''" },
  { name: "Double quote heavy", input: "\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"\"" },
  { name: "Backslash heavy", input: "\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\" },
  { name: "Slash heavy", input: "/////////////////////////////" },
  { name: "Unicode emoji only", input: "😀😃😄😁😆😅😂🤣😊😇" },
  { name: "Unicode symbols block", input: "♠♣♥♦★☆✓✗∞≈≠≤≥" },
  { name: "Zero-width characters", input: "A\u200BB\u200CC\u200DD" },
  { name: "Right-to-left marks", input: "abc\u202Edef\u202Cghi" },
  { name: "Control characters", input: "\u0000\u0001\u0002TEST\u0003\u0004" },
  { name: "Escaped new lines", input: "\\n\\n\\t\\r" },
  { name: "Mixed languages", input: "Sinhala සිංහල Tamil தமிழ் English" },
  { name: "Hex style payload", input: "0x41414141 0xDEADBEEF 0x00FF" },
  { name: "Binary style payload", input: "01010101 11110000 00001111" },
  { name: "Percent-encoded payload", input: "%3Cscript%3Ealert%281%29%3C%2Fscript%3E" },
  { name: "Japanese + symbols", input: "こんにちは ※ transliteration" },
  { name: "Hebrew + punctuation", input: "שלום, test! 123" },
  { name: "Random keyboard smash", input: "asdjklqweoiuzmxncvbpoiuytrewq" },
  { name: "Repeated punctuation", input: "!!!???...,,,;;;:::---___" },
  { name: "Bracket nesting", input: "[({<[]>})]" },
  { name: "Math expression", input: "(2+3)*5^2/0 = ?" },
  { name: "Markdown injection", input: "# Title\n- [x] task\n`code` **bold**" },
  { name: "CSV injection pattern", input: "=cmd|' /C calc'!A0" },
  { name: "JWT-like token", input: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.payload.sig" },
  { name: "Base64 long string", input: "VGVzdERhdGE=".repeat(1500) },
  { name: "Phone numbers and plus signs", input: "+94 77 123 4567 +1-555-9000" },
  { name: "Only line breaks", input: "\n\n\n\n\n\n\n" },
  { name: "Whitespace around valid words", input: "   hello   සිංහල   test   " },
  { name: "Data URI style input", input: "data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==" }
];

async function navigateToTransliteration(page) {
  await page.goto("/", { waitUntil: "domcontentloaded" });

  const transliterationEntry = page.getByRole("link", { name: /transliteration/i }).first();
  if (await transliterationEntry.count()) {
    await transliterationEntry.click({ timeout: 5000 }).catch(() => {});
  }

  const standardLink = page.getByRole("link", { name: /standard/i }).first();
  if (await standardLink.count()) {
    await standardLink.click({ timeout: 5000 }).catch(() => {});
  }

  const inputLocator = page.locator("textarea, input[type='text'], [contenteditable='true']").first();
  await expect(inputLocator).toBeVisible({ timeout: 15000 });
  return inputLocator;
}

async function clickConvertIfPresent(page) {
  const convertButton = page
    .getByRole("button", { name: /convert|transliterate|submit|generate|process/i })
    .first();

  if (await convertButton.count()) {
    await convertButton.click({ timeout: 4000 }).catch(() => {});
  } else {
    await page.keyboard.press("Enter").catch(() => {});
  }
}

test.describe("PixelsSuite Transliteration - 50 Negative Test Cases", () => {
  for (const scenario of NEGATIVE_CASES) {
    test(`Negative: ${scenario.name}`, async ({ page }) => {
      const pageErrors = [];
      page.on("pageerror", (error) => pageErrors.push(error.message));

      const input = await navigateToTransliteration(page);

      await input.click();
      await input.fill(scenario.input);
      await clickConvertIfPresent(page);

      // Basic stability checks for negative testing.
      await expect(page).toHaveURL(/pixelssuite\.com/i);
      await expect(page.locator("body")).toBeVisible();
      await expect(pageErrors, `Unexpected page errors for case: ${scenario.name}`).toHaveLength(0);

      // Input should remain available even with invalid/hostile payloads.
      await expect(input).toBeVisible();
    });
  }
});
