// PreToolUse hook for Bash. Exit 2 blocks the call and shows stderr to the agent.
// shortcut: regex on the command text, not a shell parser; a determined obfuscation can slip past. Pair with settings.json deny rules.
let raw = "";
process.stdin.on("data", (d) => (raw += d));
process.stdin.on("end", () => {
  const cmd = JSON.parse(raw).tool_input?.command ?? "";
  const block = (why) => { console.error(`Blocked by .claude/hooks/guard.mjs: ${why}`); process.exit(2); };

  if (/(^|[\s;&|(`])(ssh|scp|sftp|ssh-add|ssh-keygen|sshpass|telnet|nc|ncat|socat|sudo|su|wget)(\s|$)/.test(cmd))
    block("ssh-family, raw sockets, sudo and wget are not allowed. Use curl with --max-filesize.");
  if (/\|\s*(sudo\s+)?(sh|bash|zsh|python3?|node|perl|ruby)\b/.test(cmd))
    block("piping into an interpreter is not allowed. Save the file, read it, then run it.");
  if (/(^|[\s;&|(`])eval\s/.test(cmd) || /base64\s+(-d|--decode)/.test(cmd))
    block("eval and base64 decoding are not allowed.");
  if (/(~|\$HOME|\/Users\/[^/\s]+)\/\.(ssh|aws|gnupg|config\/gh)\b/.test(cmd))
    block("credential folders are off limits.");

  if (/(^|[\s;&|(`])curl(\s|$)/.test(cmd)) {
    const m = cmd.match(/--max-filesize[=\s]+(\d+)([kKmMgG]?)/);
    const mult = { "": 1, k: 1024, m: 1024 ** 2, g: 1024 ** 3 };
    const bytes = m ? Number(m[1]) * mult[m[2].toLowerCase()] : Infinity;
    if (bytes > 1024 ** 3) block("curl needs --max-filesize of 1G or less (for example --max-filesize 1G).");
  }
});
