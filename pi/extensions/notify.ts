/**
 * notify: a desktop notification when Pi finishes and waits for you.
 *
 * Uses terminal-notifier when it's installed (it works from any terminal,
 * including Rex and Herdr panes). Otherwise it writes the OSC 777 escape that
 * Ghostty, iTerm2 and WezTerm turn into a notification.
 */
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

const TERMINAL_NOTIFIER = ["/opt/homebrew/bin/terminal-notifier", "/usr/local/bin/terminal-notifier"].find((path) =>
	existsSync(path),
);

function notify(title: string, message: string): void {
	if (TERMINAL_NOTIFIER) {
		const child = spawn(TERMINAL_NOTIFIER, ["-title", title, "-message", message, "-group", `pi-${process.pid}`], {
			stdio: "ignore",
			detached: true,
		});
		child.on("error", () => {});
		child.unref();
		return;
	}
	process.stdout.write(`\x1b]777;notify;${title};${message}\x07`);
}

export default function (pi: ExtensionAPI) {
	// agent_settled fires once the whole run is done, after retries, compaction
	// and queued follow-ups, unlike agent_end.
	pi.on("agent_settled", async (_event, ctx) => {
		if (!ctx.hasUI) return;
		const folder = ctx.cwd.split("/").filter(Boolean).pop() ?? "pi";
		notify(`Pi: ${folder}`, "Ready for input");
	});
}
