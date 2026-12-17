// A két számla olvasása független. Hívd meg mindkét read függvényt még az első eredmény bevárása előtt. A pair a bemenet sorrendjében adja vissza az egyenlegeket. A hibát engedd tovább. Írd ki külön a hívás és a befejezés idejét.
export async function pair(
  read: (id: string) => Promise<number>,
): Promise<number[]> {
    const elso = read("ACC-001")
    const masodik = read("ACC-002")
    const lista = await Promise.all([elso, masodik])
    return lista;
   
}
