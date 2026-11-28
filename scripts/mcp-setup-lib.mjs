// The steps that put the new "margo" registration in place of the old ones, for one agent CLI.
// The steps take an `agent` object and a `run` function, so tests can use mocks. They never print command output
// on success: the output of the CLIs can hold API keys.

/**
 * Registers the server under `name` for one agent, and removes `oldName`.
 * agent.add(name), agent.remove(name): the CLI arguments.
 * agent.exists(name): true when an entry with that name is registered.
 * agent.snapshot(name): a function that puts the entry back exactly as it is now, or null when it cannot be saved.
 * Returns { ok, messages }. When it fails, an earlier "margo" entry is still there or has been put back.
 */
export const register = (agent, run, { name, oldName, trialName }) => {
  const messages = [];
  const fail = (text) => ({ ok: false, messages: [...messages, text] });
  // Try the new registration under a temporary name first. When that fails, every earlier registration stays as it was.
  const trial = run(agent.command, agent.add(trialName));
  if (trial.status !== 0) return fail(`${agent.label}: could not register.\n${(trial.stderr || trial.stdout || String(trial.error)).trim()}`);
  const cleaned = run(agent.command, agent.remove(trialName));
  let ok = true;
  if (cleaned.status !== 0) {
    ok = false;
    messages.push(`${agent.label}: the check entry "${trialName}" stays registered. Remove it with: ${agent.command} ${agent.remove(trialName).join(" ")}`);
  }

  // Keep what the entry was, so a failed add can put it back. An entry that cannot be saved is not replaced.
  const existing = agent.exists(name);
  const restore = existing ? agent.snapshot(name) : null;
  if (existing && !restore) {
    return fail(`${agent.label}: the earlier "${name}" entry cannot be saved, so it was left as it is. Remove it by hand, then run setup again.`);
  }
  if (existing && run(agent.command, agent.remove(name)).status !== 0) {
    return fail(`${agent.label}: could not remove the earlier "${name}" entry, so it was left as it is.`);
  }
  const added = run(agent.command, agent.add(name));
  if (added.status !== 0) {
    if (restore) messages.push(restore() ? `${agent.label}: the earlier "${name}" entry is back.` : `${agent.label}: could not restore the earlier "${name}" entry. Add it again by hand.`);
    return fail(`${agent.label}: could not register.\n${(added.stderr || added.stdout || String(added.error)).trim()}`);
  }

  // The old name goes only after the new one is in place.
  if (agent.exists(oldName) && run(agent.command, agent.remove(oldName)).status !== 0) {
    ok = false;
    messages.push(`${agent.label}: the old "${oldName}" entry could not be removed. Remove it with: ${agent.command} ${agent.remove(oldName).join(" ")}`);
  }
  messages.push(`${agent.label}: registered "${name}".`);
  return { ok, messages };
};
