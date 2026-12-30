

const COST = 10;

interface Hasher {
  hash(password: string): Promise<string>;
  verify(password: string, hash: string): Promise<boolean>;
}

let hasher: Promise<Hasher> | null = null;
async function createHasher(): Promise<Hasher> {
  try {
    const native = await import("@node-rs/bcrypt");
    return {
      hash: (password) => native.hash(password, { cost: COST }),
      verify: (password, hash) => native.verify(password, hash),
    };
  } catch (error) {
    console.warn(
      "[passwords] native bcrypt unavailable, falling back to bcryptjs:",
      error instanceof Error ? error.message : error
    );
    const { default: js } = await import("bcryptjs");
    return {
      hash: (password) => js.hash(password, COST),
      verify: (password, hash) => js.compare(password, hash),
    };
  }
}

function loadHasher(): Promise<Hasher> {
  hasher ??= createHasher();
  return hasher;
}

export async function hashPassword(password: string){
  return (await loadHasher()).hash(password)
}
export async function verifyPassword(candidate: string, hash: string | null | undefined): Promise<boolean>{
  if(!hash) return false;
  try {
    return await (await loadHasher()).verify(candidate, hash)
  } catch{
    return false
  }
}