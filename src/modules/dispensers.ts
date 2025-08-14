import { EasingFunction, engine, Entity, GltfContainer, Material, MaterialTransparencyMode, MeshRenderer, Schemas, Transform, Tween, TweenLoop, TweenSequence } from "@dcl/sdk/ecs"
import { Color3, Color4, Quaternion, Vector3 } from "@dcl/sdk/math"
import * as utils from "@dcl-sdk/utils"
import { ClaimConfig, ClaimConfigInstType } from "./claiming/claimConfig"
import { initClapToClaim } from "./clapToClaim"
import { hideClapToast, showClapToast } from "./claiming/ui/clapToClaimUi"

export const DispenserComponent = engine.defineComponent('dispenser-component', {
    isActive: Schemas.Boolean,
    campaignId: Schemas.String,
    campaignKey: Schemas.String,
    startDate: Schemas.Optional(Schemas.String),
    endDate: Schemas.Optional(Schemas.String)
})

export function initDispensers() {
    initClapToClaim()
//first dispenser
    createDispenserWithWearable(
        Vector3.create(-1.50, 30.25, 34),Quaternion.fromEulerDegrees(0, 270, 0),
        "models/jacket25_wearable.glb",
        ClaimConfig.campaign.Jacket
    );

//second dispenser
createDispenserWithWearable(
        Vector3.create(-1.5, 30.25, 28),Quaternion.fromEulerDegrees(0, 270, 0),
        "models/BraveModel",
        {
            refId: 'Brave',
            campaign: '0xd823577a60f55865b1d1116102f13c6fd83ed43f',
            campaignKeys: {
                key: '958J92zjRr6vLOVm5vpMdftoFYEPgEfZiW1KWj6cyDs=.DH0QiqDkO82z/AcZDIDIqzrhLzktl181ByipCeaKsgk='
            },
            startDate: new Date('2025-06-06T17:00:00Z'),
            endDate: new Date('2025-09-09T21:00:00Z')
        }
    );


}

function createDispenserWithWearable(position: Vector3, rotation: Quaternion, wearableSrc: string, campaign: ClaimConfigInstType) {
    const dispenser = engine.addEntity();
    Transform.create(dispenser, {
        position: position,
        rotation: rotation,
        scale: Vector3.create(1.5, 1.5, 1.5),
    });
    GltfContainer.create(dispenser, { src: "models/dispenser.glb" });

    const wearable = engine.addEntity();
    Transform.create(wearable, {
        position: Vector3.Zero(),
        rotation: Quaternion.create(),
        scale: Vector3.One(),
        parent: dispenser
    });
    GltfContainer.create(wearable, { src: wearableSrc });

    applyWearableTween(wearable);


    // Create a dispenser component to track the active state and campaign info
    // The campaign id and key are used to identify which reward when claiming
    
     console.log('^^^^^^^^^^^^ DISPENSER SETUP - Campaign ID:', campaign.campaign)
    console.log('^^^^^^^^^^^^ DISPENSER SETUP - Campaign Key:', campaign.campaignKeys.key)
    
    
    DispenserComponent.create(dispenser, {
        isActive: false,
        campaignId: campaign.campaign,
        campaignKey: campaign.campaignKeys.key,
        startDate: campaign.startDate?.toUTCString(),
        endDate: campaign.endDate?.toUTCString()
    });

    const wearableClaimArea = engine.addEntity()
    Transform.create(wearableClaimArea, {
        position: Vector3.add(Vector3.rotate(Vector3.scale(Vector3.Forward(), 2), rotation), position),
        scale: Vector3.create(2, 2, 2),
    });

    utils.triggers.addTrigger(
        wearableClaimArea,
        utils.NO_LAYERS,
        utils.PLAYER_LAYER_ID,
        [
            {
                type: 'sphere',
                radius: 1
            }
        ],
        (enterEntity)=>{
            DispenserComponent.getMutable(dispenser).isActive = true
            showClapToast()
        },
        (exitEntity) => {
            DispenserComponent.getMutable(dispenser).isActive = false
            hideClapToast()
        },
        Color3.Blue()
    );

    //const wearableClaimAreaPlatform = engine.addEntity()
    //Transform.create(wearableClaimAreaPlatform, {
    //    position: Transform.get(wearableClaimArea).position,
    //    rotation: Quaternion.fromEulerDegrees(90, 0, 180),
    //    scale: Vector3.create(2, 2, 0.1),
    //});
    //MeshRenderer.setPlane(wearableClaimAreaPlatform)
    //Material.setPbrMaterial(wearableClaimAreaPlatform, {
    //    texture: Material.Texture.Common({
    //        src: 'models/Clap Here.png',
    //    }),
    //    transparencyMode: MaterialTransparencyMode.MTM_ALPHA_BLEND
    //})
}

function applyWearableTween(entity: Entity) {
    Tween.create(entity, {
        mode: Tween.Mode.Rotate({
            start: Quaternion.fromEulerDegrees(0, -30, 0),
            end: Quaternion.fromEulerDegrees(0, 30, 0),
        }),
        duration: 5000,
        easingFunction: EasingFunction.EF_EASESINE,
    });

    TweenSequence.create(entity, {
        loop: TweenLoop.TL_RESTART,
        sequence: [
            {
                mode: Tween.Mode.Rotate({
                    start: Quaternion.fromEulerDegrees(0, 30, 0),
                    end: Quaternion.fromEulerDegrees(0, -30, 0),
                }),
                duration: 5000,
                easingFunction: EasingFunction.EF_EASESINE,
            },
        ],
    });
}