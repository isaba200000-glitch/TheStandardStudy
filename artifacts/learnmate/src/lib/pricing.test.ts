import test from "node:test";
import assert from "node:assert/strict";
import {
  ANNUAL_PLANS,
  COURSE_WHATSAPP_NUMBER,
  buildCourseWhatsAppLink,
  calculateYearlyTotalBdt,
  formatBdt,
} from "./pricing.ts";

test("yearly pricing totals compute accurately for 700tk and 1200tk plans", () => {
  assert.equal(calculateYearlyTotalBdt(0, 12), 0);
  assert.equal(calculateYearlyTotalBdt(700, 12), 8400);
  assert.equal(calculateYearlyTotalBdt(1200, 12), 14400);
});

test("ANNUAL_PLANS exposes exact requested monthly and annual BDT totals", () => {
  const standard = ANNUAL_PLANS.find((p) => p.id === "standard_yearly");
  const premium = ANNUAL_PLANS.find((p) => p.id === "premium_yearly");
  assert.ok(standard);
  assert.ok(premium);
  assert.equal(standard.monthlyBdt, 700);
  assert.equal(standard.yearlyTotalBdt, 8400);
  assert.equal(premium.monthlyBdt, 1200);
  assert.equal(premium.yearlyTotalBdt, 14400);
});

test("WhatsApp enrollment links target 01711388418", () => {
  const url = buildCourseWhatsAppLink("Full Course");
  assert.ok(url.startsWith(`https://wa.me/${COURSE_WHATSAPP_NUMBER}?text=`));
  assert.equal(COURSE_WHATSAPP_NUMBER, "8801711388418");
  assert.equal(formatBdt(14400), "৳14,400");
});
