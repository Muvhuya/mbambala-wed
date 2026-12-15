import { validEmail } from './email.mjs'
import { labels } from './content'
export type Reply = { attendance: string, name: string, phone: string, email: string, diet: string, message: string }
export const blank: Reply = { attendance:'', name:'', phone:'', email:'', diet:'', message:'' }
export const limits = { name:100, phone:32, email:254, diet:600, message:1200 }
export type Errors = Partial<Record<keyof Reply,string>>
export function validate(raw: Partial<Record<keyof Reply, unknown>>) {
  const value = {...blank}, errors: Errors = {}
  for (const field of Object.keys(value) as (keyof Reply)[]) {
    if (raw[field] !== undefined && typeof raw[field] !== 'string') errors[field] = labels.validation.text
    else value[field] = typeof raw[field] === 'string' ? (raw[field] as string).trim() : ''
  }
  if (!['accept','decline'].includes(value.attendance)) errors.attendance = labels.validation.attendance
  if (value.name.length < 2 || value.name.length > limits.name) errors.name = labels.validation.name
  const normal = value.phone.replace(/[\s().-]/g,'').replace(/^00/,'+')
  if (value.phone.length > limits.phone || !/^(?:0\d{9}|\+[1-9]\d{6,14})$/.test(normal)) errors.phone = labels.validation.phone
  if (value.attendance === 'decline') { value.diet = ''; value.email = '' }
  if (value.email && !validEmail(value.email)) errors.email = labels.validation.email
  if (value.diet.length > limits.diet) errors.diet = labels.validation.diet
  if (value.message.length > limits.message) errors.message = labels.validation.message
  return { value, errors }
}
