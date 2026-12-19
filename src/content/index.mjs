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
import color from './17.mjs'
import facets from './18.mjs'
import abstract from './19.mjs'
import dada from './20.mjs'
import photos from './21.mjs'
import architecture from './22.mjs'
import song from './23.mjs'
import yuan from './24.mjs'
import porcelain from './25.mjs'
import korea from './26.mjs'
import ukiyo from './27.mjs'
import mughal from './28.mjs'
import batik from './29.mjs'
import persia from './30.mjs'
import akan from './31.mjs'
import kuba from './32.mjs'
import maya from './33.mjs'
import wari from './34.mjs'
import dine from './35.mjs'
import maori from './36.mjs'

const resources = {
  '01': prehistoric, '02': egypt, '03':greece, '04':rome,
  '05':byzantine, '06':romanesque, '07':gothic, '08':renaissance,
  '09':mannerism, '10':baroque, '11':rococo, '12':neoclassicism,
  '13':romanticism, '14':realism, '15':impressionism, '16':post,
  17:color, 18:facets, 19:abstract, 20:dada, 21:photos, 22:architecture,
  23:song, 24:yuan, 25:porcelain, 26:korea, 27:ukiyo, 28:mughal, 29:batik,
  30:persia, 31:akan, 32:kuba, 33:maya, 34:wari, 35:dine, 36:maori,
}
export const rooms = periods.map(p => ({
  ...p, ...resources[p.id], look:resources[p.id].look||looks[p.id],
  works:resources[p.id].works.map(w=>diagrams[w.id]?{...w,diagram:diagrams[w.id]}:w),
}))
export const works = rooms.flatMap(p=>p.works.map(w=>({...w, period:p.id})))
export const workById = Object.fromEntries(works.map(w=>[w.id,w]))
