require('dotenv').config();

async function fetchJobs(page) {
    const role = process.env.JOB_ROLE || 'Software Engineer';
    const location = process.env.JOB_LOCATION || 'Remote';

    const searchUrl = `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(role)}&location=${encodeURIComponent(location)}&f_TPR=r86400`; // f_TPR=r86400 is past 24 hours

    console.log(`Searching for jobs: ${role} in ${location}...`);
    await page.goto(searchUrl);

    // Try multiple selectors for the job list
    const selectors = ['.jobs-search-results-list', '.scaffold-layout__list', 'ul.scaffold-layout__list-container'];
    let found = false;
    for (const selector of selectors) {
        try {
            await page.waitForSelector(selector, { timeout: 10000 });
            console.log(`Found job list using selector: ${selector}`);
            found = true;
            break;
        } catch (e) {
            // Continue to next selector
        }
    }

    if (!found) {
        await page.screenshot({ path: 'debug_search_fail.png' });
        throw new Error('Could not find the job list. A debug screenshot has been saved to debug_search_fail.png');
    }

    let jobs = [];
    // Use a more generic selector for job cards
    const jobCards = await page.$$('div[data-job-id], .job-card-container');

    for (const card of jobCards) {
        try {
            // Use more generic selectors for title, company, and link
            const title = await card.$eval('.job-card-list__title, .artdeco-entity-lockup__title', el => el.innerText.trim());
            const company = await card.$eval('.job-card-container__primary-description, .artdeco-entity-lockup__subtitle', el => el.innerText.trim());
            const link = await card.$eval('a', el => el.href);

            jobs.push({ title, company, link });
        } catch (err) {
            // Some cards might be skeletons or ads, skip them
        }
    }

    return jobs;
}

module.exports = { fetchJobs };
