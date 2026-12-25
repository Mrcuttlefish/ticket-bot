/**
 * Start something that runs on an interval. A run is skipped if the last one hasn't finished (e.g. Discord is slow
 * or there's a lot to do), so the same tickets are never handled twice at once, and errors are logged.
 * @param {import('client')} client
 * @param {string} name for the log
 * @param {() => Promise<any>} run
 * @param {number | null} interval in ms; null to only run it once
 * @param {object} [options]
 * @param {boolean} [options.now] also run it straight away
 * @returns {{ run: () => Promise<boolean>, stop: () => void }} `run` resolves to whether it ran without errors
 */
function startJob(client, name, run, interval, { now = false } = {}) {
	let running = false;
	const tick = async () => {
		if (running) {
			client.log.warn.cron(`Skipped "${name}" because the last run hasn't finished`);
			return false;
		}
		running = true;
		try {
			await run();
			return true;
		} catch (error) {
			client.log.error.cron(`"${name}" failed`);
			client.log.error.cron(error);
			return false;
		} finally {
			running = false;
		}
	};
	const timer = interval === null ? null : setInterval(tick, interval);
	if (now) tick();
	return {
		run: tick,
		stop: () => clearInterval(timer),
	};
}

module.exports = { startJob };
