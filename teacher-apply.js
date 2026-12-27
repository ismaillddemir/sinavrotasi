// Apply teacher-confirmed edits before province aliases and student lookup are built.
const inactiveQuestions = new Set();
const originalReviewIds = new Set(pendingReview);
const originalReviewNotes = {...reviewNotes};
for (const [id, edit] of Object.entries(teacherEdits)) {
  const row = bank.find(q => q[0] === id);
  // 17E: imported review records have an explicit origin note and decision.
  // A new review stays ungraded until the teacher explicitly approves it.
  if (!row && edit.reviewOriginNote && ['pending','approved'].includes(edit.reviewDecision)) {
    originalReviewIds.add(id);
    originalReviewNotes[id] = edit.reviewOriginNote;
    reviewNotes[id] = edit.reviewOriginNote;
    if (!pendingReview.includes(id)) pendingReview.push(id);
  }
  if (row) row.splice(0, row.length, ...edit.row);
  else bank.push(edit.row.slice());
  if (edit.steps.length) solutions[id] = edit.steps.slice();
  else delete solutions[id];
  // Only an explicit, valid teacher decision can remove an original review flag.
  if (originalReviewIds.has(id) && edit.reviewDecision === 'approved' &&
      typeof edit.reviewReason === 'string' && edit.reviewReason.trim().length >= 10 &&
      ['A','B','C','D'].includes(edit.row[4]) && edit.steps.join(' ').trim().length >= 25) {
    const index = pendingReview.indexOf(id);
    if (index !== -1) pendingReview.splice(index,1);
  }
  if (edit.inactive) {
    inactiveQuestions.add(id);
    if (!Object.hasOwn(reviewNotes,id)) reviewNotes[id] = 'Öğretmen tarafından pasifleştirildi; bu soru puanlanmaz.';
  }
}
function activeQuestion(id) { return !inactiveQuestions.has(id); }
const originalGraded = graded;
graded = id => activeQuestion(id) && originalGraded(id);
