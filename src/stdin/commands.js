const { StdinCommand } = require('@eartharoid/dbf');
const { inspect } = require('util');

module.exports = class Commands extends StdinCommand {
	constructor(client, options) {
		super(client, {
			...options,
			id: 'commands',
		});
	}

	async run(args) {
		switch (args[0]) {
		case 'publish': {
			// awaited, so `tickets commands publish` shows the result before it exits
			if (!this.client.isReady() || !this.client.application) {
				this.client.log.warn('The bot hasn\'t connected to Discord yet; try again once it says "Connected to Discord"');
				break;
			}
			this.client.log.info('Publishing %d commands...', this.client.commands.components.size);
			try {
				const commands = await this.client.commands.publish();
				this.client.log.success('Published %d commands (Discord can take a minute to show changes; restart Discord if they don\'t appear)', commands?.size);
			} catch (error) {
				this.client.log.warn('Failed to publish commands');
				this.client.log.error(error);
				if (error.rawError?.errors) this.client.log.error(inspect(error.rawError.errors, { depth: Infinity }));
			}
			break;
		}
		default: {
			this.client.log.info('subcommands: \n' + [
				'> commands publish',
			].join('\n'));
		}
		}
	}
};