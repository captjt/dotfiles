// Kubernetes MCP tunnels in the status bar, from bin/k8s-mcp-status in
// ~/.dotfiles: one dot per environment, the MCP client count beside it, the
// details on hover. Click anywhere on it to check again now.

import { View, div, svg } from "gpui-kit";
import { h_flex } from "gpui-base";
import { exec, theme, notify } from "herdr";

// The app starts with a bare PATH, and a login shell alone doesn't add
// ~/.dotfiles/bin, so run the script the way a terminal would.
const COMMAND = ["/bin/zsh", ["-lic", "k8s-mcp-status"]];
const EVERY_MS = 30_000;
// A tunnel that is up gets a 5 second /readyz check per environment.
const TIMEOUT_MS = 60_000;

// k8s-mcp-status prints ENVIRONMENT TUNNEL PORT MCP_CLIENTS CLUSTER, one row
// per environment. Rows are recognized by shape so new environments show up
// on their own, and anything an interactive shell prints is skipped.
function parse(stdout) {
  const rows = [];
  for (const line of stdout.split("\n")) {
    const cells = line.trim().split(/\s+/);
    if (cells.length !== 5) continue;
    const [env, tunnel, port, clients, cluster] = cells;
    if (tunnel !== "up" && tunnel !== "down") continue;
    rows.push({ env, tunnel, port, clients: Number(clients) || 0, cluster });
  }
  return rows;
}

function clock(date) {
  return [date.getHours(), date.getMinutes(), date.getSeconds()].map((n) => String(n).padStart(2, "0")).join(":");
}

function describe(row) {
  const port = row.port === "?" ? "" : ` on :${row.port}`;
  const state = {
    reachable: `tunnel up${port}, cluster reachable`,
    unreachable: `tunnel up${port}, cluster not answering /readyz`,
    "bad-proxy": `kubeconfig proxy isn't http://127.0.0.1:${row.port}`,
    offline: `tunnel down${port}`,
    unconfigured: `no ~/.kube/mcp-${row.env}.yaml`,
  }[row.cluster] ?? `tunnel ${row.tunnel}${port}, cluster ${row.cluster}`;
  const clients = row.clients === 0 ? "" : `, ${row.clients} MCP client${row.clients === 1 ? "" : "s"}`;
  return `${row.env}: ${state}${clients}`;
}

export default class K8sStatus extends View {
  init(_props, cx) {
    this.rows = null;
    this.error = null;
    this.checked = null;
    this.busy = false;
    cx.timer.every(EVERY_MS, (cx) => this.refresh(cx));
    this.refresh(cx);
  }

  refresh(cx) {
    if (this.busy) return;
    this.busy = true;
    cx.notify();
    cx.spawn(async (cx) => {
      try {
        const [command, args] = COMMAND;
        const result = await exec(command, args, { timeout: TIMEOUT_MS });
        const rows = parse(result.stdout);
        if (rows.length === 0) {
          const why = result.stderr.trim().split("\n").pop() || `exited ${result.code} with no status rows`;
          throw new Error(why);
        }
        this.warnOnDrops(rows);
        this.rows = rows;
        this.error = null;
        this.checked = new Date();
      } catch (e) {
        // Keep the last good rows; the icon turns to say they're stale.
        this.error = String(e?.message ?? e);
      } finally {
        this.busy = false;
        cx.notify();
      }
    });
  }

  // A tunnel that goes down while an MCP client still uses it is worth a
  // toast. A tunnel stopped with nothing attached isn't.
  warnOnDrops(rows) {
    if (!this.rows) return;
    for (const row of rows) {
      const before = this.rows.find((r) => r.env === row.env);
      if (before?.tunnel === "up" && row.tunnel === "down" && row.clients > 0) {
        notify({
          title: `${row.env} tunnel dropped`,
          body: `${row.clients} MCP client${row.clients === 1 ? " is" : "s are"} still attached. Run gke-tunnel ensure ${row.env}.`,
          level: "warning",
        });
      }
    }
  }

  dot(row, t) {
    const fill = { reachable: t.ansi2, unreachable: t.ansi3, "bad-proxy": t.ansi1 }[row.cluster];
    const base = div().size(7).rounded(4).flex_none();
    // Down or unconfigured is the usual resting state: a hollow ring, not an alarm.
    return fill ? base.bg(fill) : base.border(1).border_color(t.dim);
  }

  env(row, t) {
    const up = row.tunnel === "up";
    return h_flex().id(`env-${row.env}`).gap(5).items_center().tooltip(describe(row))
      .child(this.dot(row, t))
      .child(div().text_color(up ? t.foreground : t.muted).child(row.env))
      .when(row.clients > 0, (el) => el.child(div().text_color(t.accent).child(String(row.clients))));
  }

  render() {
    const t = theme();
    const stale = this.error !== null;
    const summary = stale
      ? `k8s-mcp-status failed: ${this.error}`
      : this.checked
        ? `Kubernetes MCP tunnels, checked ${clock(this.checked)}. Click to check now.`
        : "Checking Kubernetes MCP tunnels…";
    const icon = div().id("k8s-icon").flex_none().tooltip(summary)
      .text_color(stale ? t.blocked : t.muted)
      .when(this.busy, (el) => el.loop("opacity", { from: 0.35, to: 1, period: 900 }))
      .child(svg("mods/k8s-status/helm.svg").size(13));

    const envs = this.rows
      ? this.rows.map((row) => this.env(row, t))
      : [div().text_color(t.dim).child(stale ? "k8s unavailable" : "k8s…")];

    return h_flex().id("root").size_full().pr(14).pl(12).gap(14).items_center().justify_end()
      .bg(t.chrome).border_t(1).border_color(t.border)
      .text_size(11.8).text_color(t.muted).cursor_pointer()
      .on_click((_e, cx) => this.refresh(cx))
      .child(div().w(1).h(12).flex_none().bg(t.border))
      .child(icon)
      .children(envs);
  }
}
