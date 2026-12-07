import { formatArchitectureReport } from './reporters/console-reporter.mjs';
import { validateArchitecture } from './validators/ast-validator.mjs';

const showReport = process.argv.includes('--report');
const result = validateArchitecture(process.cwd());
console.log(formatArchitectureReport(result, showReport));

if (result.violations.length > 0) {
  process.exit(1);
}
