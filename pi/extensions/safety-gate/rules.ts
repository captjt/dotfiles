/**
 * Rules for safety-gate, kept free of Pi imports so `node --test` can check
 * them. Matching is deliberately broad: a false alarm costs one confirmation,
 * a miss can cost a cluster or a branch.
 */

interface CommandRule {
	pattern: RegExp;
	reason: string;
}

// Words that start a command: the start of the line or after ; && || | ( ` $(.
const START = String.raw`(?:^|[;&|(\x60]|\$\()\s*(?:sudo\s+|env\s+(?:\S+=\S*\s+)*|command\s+|\S+=\S*\s+)*`;
const cmd = (body: string, flags = "i") => new RegExp(START + body, flags);

const COMMAND_RULES: CommandRule[] = [
	// Files and disks
	{ pattern: cmd(String.raw`rm\s+(?:\S+\s+)*-(?:[a-z]*r[a-z]*|-recursive)\b`), reason: "deletes files recursively" },
	{ pattern: /\bsudo\s/i, reason: "runs as root" },
	{ pattern: cmd(String.raw`(?:dd|mkfs(?:\.\w+)?|shred)\b`), reason: "can overwrite a disk or file" },
	{ pattern: cmd(String.raw`diskutil\s+(?:erase|zero|partition|unmount)`), reason: "changes a disk" },
	{ pattern: cmd(String.raw`(?:chmod|chown)\s+(?:\S+\s+)*(?:-R\b|777\b)`), reason: "changes permissions broadly" },
	{ pattern: /\b(?:curl|wget)\b[^|;&]*\|\s*(?:sudo\s+)?(?:ba|z)?sh\b/i, reason: "pipes a download into a shell" },

	// Git: history and uncommitted work
	{ pattern: cmd(String.raw`git\s+(?:-C\s+\S+\s+)?push\b[^;&|]*(?:\s-f\b|--force\b|--force-with-lease|--mirror\b|--delete\b|\s:\S)`), reason: "force-pushes or deletes a remote branch" },
	{ pattern: cmd(String.raw`git\s+(?:-C\s+\S+\s+)?reset\b[^;&|]*--hard`), reason: "discards uncommitted changes" },
	{ pattern: cmd(String.raw`git\s+(?:-C\s+\S+\s+)?clean\b[^;&|]*\s-[a-z]*f`), reason: "deletes untracked files" },
	{ pattern: cmd(String.raw`git\s+(?:-C\s+\S+\s+)?(?:checkout|restore)\b(?![^;&|]*--staged)[^;&|]*\s(?:--\s+)?\.(?:\s|$)`), reason: "discards changes in the working tree" },
	{ pattern: cmd(String.raw`git\s+(?:-C\s+\S+\s+)?branch\b[^;&|]*\s-D\b`, ""), reason: "force-deletes a branch" },
	{ pattern: cmd(String.raw`git\s+(?:-C\s+\S+\s+)?stash\s+(?:drop|clear)\b`), reason: "deletes stashed work" },
	{ pattern: cmd(String.raw`git\s+(?:-C\s+\S+\s+)?filter-(?:branch|repo)\b`), reason: "rewrites history" },

	// Clusters and cloud
	{ pattern: cmd(String.raw`kubectl\s+(?:\S+\s+)*?(?:delete|apply|create|replace|patch|edit|scale|drain|cordon|uncordon|taint|label|annotate|set|autoscale|rollout\s+(?:restart|undo|pause|resume))\b`), reason: "changes a Kubernetes cluster" },
	{ pattern: cmd(String.raw`helm\s+(?:\S+\s+)*?(?:install|upgrade|uninstall|delete|rollback)\b`), reason: "changes a Helm release" },
	{ pattern: cmd(String.raw`(?:terraform|terragrunt|tofu)\s+(?:\S+\s+)*?(?:apply|destroy|import|taint|untaint|force-unlock|state\s+(?:rm|mv|push|replace-provider)|run-all\s+(?:apply|destroy))\b`), reason: "changes infrastructure or its state" },
	{ pattern: cmd(String.raw`gcloud\s+[^;&|]*\b(?:delete|reset|stop|disable)\b`), reason: "changes Google Cloud resources" },
	{ pattern: cmd(String.raw`(?:gsutil\s+(?:-m\s+)?(?:rm|rb)|gcloud\s+storage\s+(?:rm|buckets\s+delete))\b`), reason: "deletes Cloud Storage data" },
	{ pattern: cmd(String.raw`aws\s+[^;&|]*\b(?:delete|terminate|remove|rb|rm|purge)[\w-]*\b`), reason: "changes AWS resources" },
	{ pattern: cmd(String.raw`az\s+[^;&|]*\b(?:delete|purge|stop|deallocate)\b`), reason: "changes Azure resources" },
	{ pattern: cmd(String.raw`docker\s+(?:system|volume|image|container|network|builder)\s+prune\b`), reason: "deletes Docker data" },
	{ pattern: cmd(String.raw`docker\s+volume\s+rm\b`), reason: "deletes Docker volumes" },

	// Databases and publishing
	{ pattern: /\b(?:drop\s+(?:database|schema|table)|truncate\s+(?:table\s+)?\w)/i, reason: "deletes database data" },
	{ pattern: cmd(String.raw`(?:npm|pnpm|yarn)\s+publish\b`), reason: "publishes a package" },
	{ pattern: cmd(String.raw`gh\s+(?:repo\s+(?:delete|archive)|release\s+(?:create|delete)|pr\s+merge|secret\s+(?:set|delete))\b`), reason: "changes GitHub" },
	{ pattern: cmd(String.raw`(?:shutdown|reboot|halt)\b`), reason: "stops the machine" },
];

/** Why a bash command needs confirmation, or undefined when it doesn't. */
export function riskyCommandReason(command: string): string | undefined {
	for (const line of command.split(/\n/)) {
		for (const rule of COMMAND_RULES) {
			if (rule.pattern.test(line)) return rule.reason;
		}
	}
	return undefined;
}

/** Files an agent should never write or edit without asking. */
export function protectedPathReason(path: string, home: string): string | undefined {
	const absolute = path.startsWith("~/") ? home + path.slice(1) : path;
	const name = absolute.split("/").pop() ?? absolute;
	const under = (dir: string) => absolute === `${home}/${dir}` || absolute.startsWith(`${home}/${dir}/`);

	if (/^\.env(?:\..+)?$/.test(name) && !/\.(?:example|sample|template|dist)$/.test(name)) return "an env file with secrets";
	if (/\.(?:pem|key|p12|pfx|keystore|jks)$/.test(name) || /^id_(?:rsa|ed25519|ecdsa|dsa)$/.test(name)) return "a private key";
	if (name === "kubeconfig" || /\.kubeconfig$/.test(name)) return "a kubeconfig";
	if (absolute === `${home}/.localrc`) return "~/.localrc (local secrets)";
	if (absolute === `${home}/.pi/agent/auth.json`) return "Pi's saved logins";
	for (const dir of [".ssh", ".gnupg", ".kube", ".aws", ".azure", ".config/gcloud", ".docker"]) {
		if (under(dir)) return `~/${dir} (credentials)`;
	}
	if (/(^|\/)\.git\/(?!info\/exclude$)/.test(absolute)) return "git's internal files";
	if (/(^|\/)(?:terraform\.tfstate(?:\.backup)?)$/.test(absolute)) return "Terraform state";
	return undefined;
}
