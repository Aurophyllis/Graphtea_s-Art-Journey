import {periods} from './periods.mjs'
import {looks} from './looks.mjs'
import {diagrams} from './diagrams.mjs'
import prehistoric from './01.mjs'
import egypt from './02.mjs'
import greece from './03.mjs'
import rome from './04.mjs'
import byzantine from './05.mjs'
import romanesque from './06.mjs'
import gothic from './07.mjs'
import renaissance from './08.mjs'
import mannerism from './09.mjs'
import baroque from './10.mjs'
import rococo from './11.mjs'
import neoclassicism from './12.mjs'
import romanticism from './13.mjs'
import realism from './14.mjs'
import impressionism from './15.mjs'
import post from './16.mjs'

const resources = {
  '01': prehistoric, '02': egypt, '03':greece, '04':rome,
  '05':byzantine, '06':romanesque, '07':gothic, '08':renaissance,
  '09':mannerism, '10':baroque, '11':rococo, '12':neoclassicism,
  '13':romanticism, '14':realism, '15':impressionism, '16':post,
}
export const rooms = periods.map(p => ({
  ...p, ...resources[p.id], look:looks[p.id],
  works:resources[p.id].works.map(w=>diagrams[w.id]?{...w,diagram:diagrams[w.id]}:w),
}))
export const works = rooms.flatMap(p=>p.works.map(w=>({...w, period:p.id})))
export const workById = Object.fromEntries(works.map(w=>[w.id,w]))
