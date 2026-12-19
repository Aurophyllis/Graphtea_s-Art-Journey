import {localize} from './locale.mjs'
import {rooms,works,workById} from './content/index.mjs'
import {periods,periodById} from './content/periods.mjs'
import {volumes,volumeFor as findVolume} from './content/volumes.mjs'
import {windows,groups,bridges,parallels} from './content/route.mjs'
import {dialogues} from './content/dialogues.mjs'
import {experiments} from './content/experiments.mjs'
import {artExercises} from './content/exercises.mjs'

const source={rooms,works,workById,periods,periodById,volumes,windows,groups,bridges,parallels,dialogues,experiments,artExercises}
export const edition=()=>localize(source)
export const volumeFor=id=>localize(findVolume(id))
