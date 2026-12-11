/**
 * git-guard: keeps git commands that pi's agent runs from hanging or
 * skipping hooks.
 *
 * - No editors or prompts. The gitconfig sets core.editor = nvim and a
 *   commit template, so `git commit` without -m, `git rebase -i`, or a merge
 *   commit would open an editor the agent can't use and wait forever. The
 *   editors become `true` (a no-op), and git never prompts for credentials.
 * - No `--no-verify`. The agent should fix what a hook reports or ask, not
 *   skip the hook.
 */
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { isToolCallEventType } from "@earendil-works/pi-coding-agent";

const RUNS_GIT = /(^|[\s;&|(`])git(\s|$)/;
const SKIPS_HOOKS = /--no-verify\b/;

const QUIET_GIT_ENV = [
	"GIT_EDITOR=true",
	"GIT_SEQUENCE_EDITOR=true",
	"GIT_MERGE_AUTOEDIT=no",
	"GIT_TERMINAL_PROMPT=0",
].join(" ");

export default function gitGuard(pi: ExtensionAPI) {
	pi.on("tool_call", (event) => {
		if (!isToolCallEventType("bash", event)) return;

		const command = event.input.command;
		if (!RUNS_GIT.test(command)) return;

		if (SKIPS_HOOKS.test(command)) {
			return {
				block: true,
				reason:
					"git-guard: --no-verify isn't allowed. Fix what the hook reports, " +
					"or ask the user how to proceed.",
			};
		}

		// tool_call handlers may change the input in place before it runs.
		event.input.command = `export ${QUIET_GIT_ENV}\n${command}`;
	});
}
