// Írd meg az amount típusőrt. Csak 1 és 1 000 000 közötti egész forintot fogadj el, a határokat is beleértve. Próbáld ki számmal, szöveggel és null értékkel. Készíts külön TransferDto típust a 12. napi bemenethez.
export interface TransferDto {
  amount : number
}

export function amount(n: unknown): n is number {
  return typeof n === 'number' 
  && Number.isInteger(n)
  && n >=1 
  && n <=1000000
}
