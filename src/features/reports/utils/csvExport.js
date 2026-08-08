/**
 * Small client-side CSV export — Version 1's approved export scope
 * ("CSV export only... no large dependency"). Serializes the currently
 * loaded report response (already in memory, no extra request) into one
 * multi-section CSV file, mirroring rawhtml/reports.html's single
 * top-level "Export Report" affordance without its PDF/XLSX/scheduled-
 * report machinery, all explicitly deferred by this phase's scope.
 */
function escapeCsvValue(value) {
  if (value === null || value === undefined) return '';
  const str = String(value);
  return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

function row(values) {
  return values.map(escapeCsvValue).join(',');
}

export function buildFeedbackSummaryCsv(report) {
  const lines = [];

  lines.push('Feedback Summary Report');
  lines.push(row(['Generated At', new Date().toISOString()]));
  lines.push('');

  lines.push('Summary');
  lines.push(row(['Metric', 'Value']));
  lines.push(row(['Total Feedback', report.summary.totalFeedback]));
  lines.push(row(['Average Rating', report.summary.averageRating ?? 'No data']));
  lines.push(row(['Feedback Today', report.summary.feedbackToday]));
  lines.push(row(['Feedback This Week', report.summary.feedbackThisWeek]));
  lines.push(row(['Feedback This Month', report.summary.feedbackThisMonth]));
  lines.push(row(['Active Surveys', report.summary.activeSurveysCount]));
  lines.push(row(['Active Tablets', report.summary.activeTabletsCount]));
  lines.push(row(['Departments Represented', report.summary.departmentsRepresented]));
  lines.push('');

  lines.push('Feedback Trend');
  lines.push(row(['Date', 'Count']));
  report.feedbackTrend.forEach((point) => lines.push(row([point.date, point.count])));
  lines.push('');

  lines.push('Rating Distribution');
  lines.push(row(['Rating', 'Count', 'Percentage']));
  report.ratingDistribution.forEach((bucket) => lines.push(row([bucket.rating, bucket.count, `${bucket.percentage}%`])));
  lines.push('');

  lines.push('Feedback by Department');
  lines.push(row(['Department', 'Feedback Count', 'Average Rating']));
  report.feedbackByDepartment.forEach((r) =>
    lines.push(row([r.departmentName, r.count, r.averageRating ?? 'No data'])),
  );
  lines.push('');

  lines.push('Feedback by Survey');
  lines.push(row(['Survey', 'Feedback Count', 'Average Rating']));
  report.feedbackBySurvey.forEach((r) => lines.push(row([r.surveyTitle, r.count, r.averageRating ?? 'No data'])));
  lines.push('');

  lines.push('Feedback by Location');
  lines.push(row(['Location', 'Department', 'Feedback Count', 'Average Rating']));
  report.feedbackByLocation.forEach((r) =>
    lines.push(row([r.locationName, r.departmentName, r.count, r.averageRating ?? 'No data'])),
  );
  lines.push('');

  lines.push('Survey Performance');
  lines.push(row(['Survey Title', 'Assignment Type', 'Feedback Count', 'Average Rating', 'Published']));
  report.surveyPerformance.forEach((r) =>
    lines.push(row([r.title, r.assignmentType, r.feedbackCount, r.averageRating ?? 'No data', r.isPublished ? 'Yes' : 'No'])),
  );
  lines.push('');

  lines.push('Tablet Contribution');
  lines.push(row(['Tablet', 'Department', 'Location', 'Feedback Count', 'Last Feedback']));
  report.tabletContribution.forEach((r) =>
    lines.push(row([r.deviceName, r.departmentName, r.locationName, r.feedbackCount, r.lastFeedbackAt ?? 'Never'])),
  );

  return lines.join('\n');
}

export function downloadCsv(filename, csvContent) {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
