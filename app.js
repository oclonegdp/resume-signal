const resumeInput = document.querySelector('#resume-input');
const jobInput = document.querySelector('#job-input');
const results = document.querySelector('#results');
const message = document.querySelector('#form-message');

const stopWords = new Set('a an and are as at be by for from has in is it of on or that the to with your you our this will'.split(' '));
const impactWords = new Set('built created improved increased reduced delivered launched led managed optimized generated grew saved automated designed analyzed owned'.split(' '));
const sectionNames = ['experience', 'education', 'skills', 'summary'];

const samples = [{ resume: `Product marketing specialist with 4 years of experience helping SaaS teams grow.

Experience
Marketing Specialist, Northstar Labs
Created launch campaigns and improved trial activation by 24%.
Managed customer research and weekly reporting.

Education
BA in Communications

Skills
Content strategy, customer research, analytics, HubSpot, Google Analytics`, job: `We are looking for a Product Marketing Manager to own go-to-market strategy, customer research, product launches, positioning, messaging, analytics, and cross-functional collaboration. Experience with SaaS, HubSpot, and Google Analytics is preferred.` }, { resume: `Frontend developer with 5 years building accessible web products.

Experience
Frontend Engineer, Brightline
Built React interfaces, reduced page load time by 42%, and shipped reusable TypeScript components.

Skills
React, TypeScript, JavaScript, accessibility, testing, performance`, job: `We need a frontend engineer to build React and TypeScript features, improve web performance, write tests, collaborate with product designers, and deliver accessible user experiences.` }];
let sampleIndex = 0;

function words(text) {
  return (text.toLowerCase().match(/[a-z][a-z+.#-]{2,}/g) || []).filter((word) => !stopWords.has(word));
}

function unique(values) {
  return [...new Set(values)];
}

function updateCount(input, target) {
  const count = words(input.value).length;
  target.textContent = `${count} word${count === 1 ? '' : 's'}`;
}

function analyze() {
  const resume = resumeInput.value.trim();
  const job = jobInput.value.trim();
  if (!resume || !job) {
    message.textContent = 'Paste both texts so the checker can compare them.';
    results.hidden = true;
    return;
  }

  const resumeWords = unique(words(resume));
  const jobWords = unique(words(job));
  const matched = jobWords.filter((word) => resumeWords.includes(word));
  const keywordScore = Math.min(100, Math.round((matched.length / Math.max(1, Math.min(jobWords.length, 35))) * 100));
  const foundSections = sectionNames.filter((section) => resume.toLowerCase().includes(section));
  const structureScore = Math.min(4, foundSections.length);
  const impactCount = resumeWords.filter((word) => impactWords.has(word)).length;
  const impactScore = Math.min(100, impactCount * 12);
  const score = Math.round(keywordScore * 0.5 + (structureScore / 4) * 25 + impactScore * 0.25);
  const missing = jobWords.filter((word) => !resumeWords.includes(word)).slice(0, 6);
  const recommendations = [];

  if (keywordScore < 60) recommendations.push(`Add evidence for relevant terms from the job: ${missing.join(', ') || 'the core responsibilities'}.`);
  if (structureScore < 4) recommendations.push(`Make your resume easier to scan by adding: ${sectionNames.filter((section) => !foundSections.includes(section)).join(', ')}.`);
  if (impactScore < 60) recommendations.push('Replace soft phrases with measurable outcomes: saved time, increased revenue, reduced errors, or grew a metric.');
  if (resumeWords.length < 180) recommendations.push('Your resume is short on evidence. Add 2-3 outcome-focused bullets for your most relevant role.');
  if (recommendations.length === 0) recommendations.push('Your resume has a solid signal. Tailor the first third to the exact language of this role before applying.');

  document.querySelector('#score-value').textContent = score;
  document.querySelector('#score-title').textContent = score >= 75 ? 'Strong starting signal' : score >= 50 ? 'Good foundation, needs tailoring' : 'Needs a sharper match';
  document.querySelector('#score-summary').textContent = `${matched.length} relevant terms found across ${jobWords.length} meaningful job terms.`;
  document.querySelector('#keyword-score').textContent = `${keywordScore}%`;
  document.querySelector('#keyword-note').textContent = keywordScore >= 60 ? 'The language is reasonably aligned.' : 'The resume misses too much of the job language.';
  document.querySelector('#structure-score').textContent = `${structureScore}/4`;
  document.querySelector('#structure-note').textContent = foundSections.length ? `${foundSections.join(', ')} detected.` : 'Standard sections were not detected.';
  document.querySelector('#impact-score').textContent = `${impactScore}%`;
  document.querySelector('#impact-note').textContent = `${impactCount} impact verb${impactCount === 1 ? '' : 's'} found.`;
  document.querySelector('#recommendation-list').innerHTML = recommendations.map((item) => `<li>${item}</li>`).join('');
  message.textContent = 'Analysis complete. Nothing was uploaded.';
  results.hidden = false;
  results.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

resumeInput.addEventListener('input', () => updateCount(resumeInput, document.querySelector('#resume-count')));
jobInput.addEventListener('input', () => updateCount(jobInput, document.querySelector('#job-count')));
document.querySelector('#analyze-button').addEventListener('click', analyze);
document.querySelector('#sample-button').addEventListener('click', () => {
  const sample = samples[sampleIndex % samples.length];
  sampleIndex += 1;
  resumeInput.value = sample.resume;
  jobInput.value = sample.job;
  updateCount(resumeInput, document.querySelector('#resume-count'));
  updateCount(jobInput, document.querySelector('#job-count'));
  message.textContent = 'Sample loaded. Click Analyze my resume.';
});
document.querySelector('#clear-button').addEventListener('click', () => {
  resumeInput.value = '';
  jobInput.value = '';
  results.hidden = true;
  message.textContent = '';
  updateCount(resumeInput, document.querySelector('#resume-count'));
  updateCount(jobInput, document.querySelector('#job-count'));
});
document.querySelector('#notify-button').addEventListener('click', () => {
  message.textContent = 'The full kit is being prepared. The free checker is available now.';
  document.querySelector('#checker-title').scrollIntoView({ behavior: 'smooth' });
});
