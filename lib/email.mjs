// One plain mailbox. Restrict to dot-atoms so the same value is safe in
// an email envelope, a To address and an iCalendar mailto URI.
export function validEmail(value) {
  if (typeof value !== 'string' || value.length > 254) return false
  const parts = value.split('@')
  if (parts.length !== 2 || parts[0].length > 64) return false
  const atoms = parts[0].split('.')
  const invalidAtom = /[^A-Za-z0-9!#$%&'*+/=?^_\x60{|}~-]/
  const label = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/
  const domain = parts[1].split('.')
  return atoms.every(atom => atom.length > 0 && !invalidAtom.test(atom)) && domain.length >= 2 && domain.every(part => label.test(part))
}
