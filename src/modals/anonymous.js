const { Modal } = require('@eartharoid/dbf');
const { reply } = require('../commands/slash/anonymous');

/** The form shown by /anonymous without a message */
module.exports = class AnonymousModal extends Modal {
	constructor(client, options) {
		super(client, {
			...options,
			id: 'anonymous',
		});
	}

	/**
	 * @param {*} id
	 * @param {import("discord.js").ModalSubmitInteraction} interaction
	 */
	async run(id, interaction) {
		await reply(this.client, interaction, interaction.fields.getTextInputValue('message').trim());
	}
};
