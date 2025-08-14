
import { initDispensers } from './modules/dispensers'
import { setupUi } from './ui'
import { engine, Transform, GltfContainer } from '@dcl/sdk/ecs'
import { Vector3, Quaternion } from '@dcl/sdk/math'



export function main() {

    initDispensers()
    setupUi()
  // Create a new entity with facaster.glb 
    const farcasterTest = engine.addEntity()
    Transform.create(farcasterTest, {
        position: Vector3.create(-7.75, 0, 31),
        rotation: Quaternion.fromEulerDegrees(0, 0, 0),
        scale: Vector3.create(1, 1, 1)
    })
    GltfContainer.create(farcasterTest, {
        src: 'assets/scene/Models/farcaster.glb'
    })
    console.log('Created new facemoonbuilding.glb entity from code:', farcasterTest)

}