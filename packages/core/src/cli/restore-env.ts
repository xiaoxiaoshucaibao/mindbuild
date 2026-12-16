export function restoreEnv(name: "DSH_HOME" | "DSH_AGENTS_HOME", value: string | undefined) {
  if (value === undefined) {
    delete process.env[name];
    return;
  }
  process.env[name] = value;
}
