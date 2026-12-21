import axe from "axe-core";
import { expect } from "vite-plus/test";

type AxeRun = typeof axe.run;
type AxeContext = Parameters<AxeRun>[0];
type AxeOptions = axe.RunOptions;
type AxeResults = axe.AxeResults;

export async function runAccessibilityChecks(
  context: AxeContext = document.body,
  options: AxeOptions = {},
): Promise<AxeResults> {
  return axe.run(context as axe.ElementContext, options);
}

export async function expectNoAccessibilityViolations(
  context: AxeContext = document.body,
  options: AxeOptions = {},
): Promise<AxeResults> {
  const results = await runAccessibilityChecks(context, options);

  const violations = results.violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact,
    help: violation.help,
    helpUrl: violation.helpUrl,
    nodes: violation.nodes.map((node) => ({
      target: node.target,
      html: node.html,
      failureSummary: node.failureSummary,
    })),
  }));

  expect(violations).toEqual([]);

  return results;
}
