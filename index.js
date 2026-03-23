const { login } = require('./auth');
const { fetchJobs } = require('./fetcher');
const fs = require('fs');

async function main() {
    const { browser, page } = await login();

    try {
        const jobs = await fetchJobs(page);
        console.log(`Fetched ${jobs.length} jobs.`);

        if (jobs.length > 0) {
            let output = '# Latest LinkedIn Jobs\n\n';
            jobs.forEach((job, index) => {
                output += `${index + 1}. **${job.title}** at *${job.company}*\n   [Apply Here](${job.link})\n\n`;
            });

            fs.writeFileSync('./jobs.md', output);
            console.log('Results saved to jobs.md');
        } else {
            console.log('No jobs found in the past 24 hours.');
        }
    } catch (err) {
        if (page) await page.screenshot({ path: 'debug_main_fail.png' });
        console.error('An error occurred during fetching:', err);
    } finally {
        await browser.close();
    }
}

main();
