/** Runs a command, and stops the film when it fails. */
export async function run(command: string[], input = ""): Promise<void> {
  const stdin = new Blob([input]);

  if ((await Bun.spawn(command, { stdin, stderr: "inherit" }).exited) !== 0)
    throw new Error(`${command[0]} couldn't make the film`);
}
