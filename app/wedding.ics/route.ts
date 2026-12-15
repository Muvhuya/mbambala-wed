import { wedding } from '@/lib/content'
import { calendar } from '@/server/calendar.mjs'
export function GET() {
  return new Response(calendar(wedding), {headers: {'Content-Type':'text/calendar; charset=utf-8','Content-Disposition':'attachment; filename="wedding-arrival.ics"'}})
}
