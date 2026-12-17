export async function pair(
  read: (id: string) => Promise<number>,
): Promise<number[]> {
  return Promise.all([read("ACC-001"), read("ACC-002")]);
}
