/**
 * safety-gate: Pi runs commands without asking, so this asks first for the
 * ones that are hard to undo: recursive deletes, force pushes and discarded
 * work, cluster, Helm, Terraform and cloud changes, dropped databases,
 * publishing. It also asks before the agent writes or edits secrets and
 * credentials (.env files, keys, kubeconfigs, ~/.localrc, ~/.ssh, ...).
 *
 * Without a UI to ask in (print or RPC mode), the call is blocked and the
 * agent is told to ask the user. The rules are in rules.ts.
 */
import { homedir } from "node:os";
import { resolve } from "node:path";
import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";
import { isToolCallEventType } from "@earendil-works/pi-coding-agent";
import { protectedPathReason, riskyCommandReason } from "./rules.ts";

const HOME = homedir();

async function allowed(ctx: ExtensionContext, title: string, detail: string): Promise<boolean> {
	if (!ctx.hasUI) return false;
	const choice = await ctx.ui.select(`⚠️  ${title}\n\n  ${detail}\n\nAllow it?`, ["No", "Yes, run it once"]);
	return choice === "Yes, run it once";
}

function blocked(what: string) {
	return {
		block: true,
		reason:
			`safety-gate: the user didn't approve this (${what}). ` +
			"Don't retry it another way; tell the user what you wanted to do and why, and let them decide.",
	};
}

export default function safetyGate(pi: ExtensionAPI) {
	pi.on("tool_call", async (event, ctx) => {
		if (isToolCallEventType("bash", event)) {
			const reason = riskyCommandReason(event.input.command);
			if (!reason) return;
			// Show the command without the env line git-guard may have prepended.
			const shown = event.input.command.replace(/^export GIT_EDITOR=\S+[^\n]*\n/, "");
			if (await allowed(ctx, `This command ${reason}.`, shown)) return;
			return blocked(reason);
		}

		if (event.toolName === "write" || event.toolName === "edit") {
			const path = (event.input as { path?: unknown }).path;
			if (typeof path !== "string") return;
			const reason = protectedPathReason(resolve(ctx.cwd, path.replace(/^~(?=\/)/, HOME)), HOME);
			if (!reason) return;
			if (await allowed(ctx, `The agent wants to ${event.toolName} ${reason}.`, path)) return;
			return blocked(`${event.toolName} ${reason}`);
		}
	});
}
