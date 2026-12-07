export function formatArchitectureReport(result, includeMetrics = false) {
  const lines = [];

  if (includeMetrics) {
    lines.push('Architecture Metrics:');
    lines.push(` - Files scanned: ${result.filesScanned}`);
    lines.push(` - Inline templates: ${result.metrics.inlineTemplates}`);
    lines.push(` - Inline styles: ${result.metrics.inlineStyles}`);
    lines.push(` - Interfaces outside .model.ts: ${result.metrics.interfacesOutsideModels}`);
    lines.push(` - Type aliases outside .model.ts: ${result.metrics.typeAliasesOutsideModels}`);
    lines.push(` - Circular dependencies: ${result.metrics.circularDependencies}`);
    lines.push(` - Total violations: ${result.metrics.totalViolations}`);
  }

  if (result.violations.length === 0) {
    lines.push(`Architecture check passed (${result.filesScanned} files, 0 violations).`);
    return lines.join('\n');
  }

  for (const v of result.violations) {
    lines.push('');
    lines.push(`[${v.code}] ${v.message}`);
    lines.push(`Arquivo: ${v.file}`);
    lines.push(`Linha: ${v.line}, Coluna: ${v.column}`);
    lines.push(`Correção: ${v.suggestion}`);
  }

  return lines.join('\n');
}
