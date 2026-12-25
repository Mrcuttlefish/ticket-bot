const {
	getDashboardPermissions, getPrivilegeLevel,
} = require('../../../../lib/users');
const { iconURL } = require('../../../../lib/misc');

module.exports.get = fastify => ({
	handler: async (req, res) => {
		const { client } = req.routeOptions.config;
		const guild = client.guilds.cache.get(req.params.guild);
		const member = await guild.members.fetch(req.user.id);
		const privilegeLevel = await getPrivilegeLevel(member);
		res.send({
			// Manage Server, or a dashboard role: whether to link to the settings
			canOpenSettings: privilegeLevel >= 2 || (await getDashboardPermissions(member)).length > 0,
			id: guild.id,
			logo: iconURL(guild),
			name: guild.name,
			privilegeLevel,
		});
	},
	onRequest: [fastify.authenticate, fastify.isMember],
});

