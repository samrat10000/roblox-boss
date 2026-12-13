# Modular avatar kit | Start here

Sam wants a reusable cast independent of story. The studio generates temporary unrigged geometry for visual checks. A full export contains study.obj, study.mtl and study-views.png. The OBJ groups are named by catalog ID. Skin is a material choice. A preview group is not a finished asset. Production meshes, textures and animation rigs are pending. Keep production gated on Sam's approval. Do not assign names, lore, relationships or roles.

## 1. Read the design

1.1 See dist/lineup.png for A01 through A06 from left to right. A01 has long black hair and red glasses. A02 has twin puffs and a camera. A03 has a lilac fringe. A04 has star clips. A05 has an ochre cap. A06 has a dark bob and silver headphones.

1.2 Use catalog.json as the shared list of IDs, body defaults, attachment targets and 40 preset overrides. Preserve the block proportions, wide hems, graphic faces and layered hair. Keep outfits and identity independent. Shoes hidden under trousers and other unseen surfaces are proposed designs.

## 2. Build once after approval

2.1 Start with one original block body and one shared skeleton, block_v1. Proposed joint names follow the R15 layout. This is an internal art convention, with no Roblox runtime compatibility claimed. In a dedicated master file, freeze the neutral pose, sole baseline, scale, bone transforms, material names, face UVs and all attachment transforms before fitting garments. Record those values in the shared project alongside the master. Use character left and right. Never duplicate a rig just to change appearance.

2.2 In Blender, link the master collection and reference separate part collections named by catalog ID. Keep the skeleton present when replacing surfaces. Head, torso, arms, legs, hands and feet are independent. Paired parts contain independently named left and right meshes and can take independent leftHand and rightHand overrides. Keep wrist and ankle seam loops, normals and joint weights identical between variants. Define SkinMaterial once and drive exposed skin on the face, hands and feet together.

2.3 Use head-local anchors for FacePlane, BrowPlane, MouthPlane, HairRoot, Bridge, Crown, EarPair and HairSide. Use upper torso anchors for Collar and Crossbody and lower torso for Waist. Keep face layers independently replaceable. Fit clothing to the shared skeleton. Bind rigid accessories to anchors. Never bake hair, eyewear, shoes, sleeves or bags into the body. Reuse materials for color changes. A new mesh is justified for a changed silhouette or fit.

2.4 Apply hides only to named surface groups, never bones. Restore hidden groups on removal. Keep shoes and feet distinct even when feet are hidden. Define extra masks for proved clipping only. The cap and clip restrictions are conservative starting rules pending fit tests. Garments require physical checks even when the checker accepts a combination.

## 3. Change an outfit

3.1 From this folder run node test.cjs, then node resolve.cjs A01 and node resolve.cjs demo.json. Node 18+ is sufficient. No packages required. The resolver prints a plan. It does not operate Blender.

3.2 The selection order is base, then preset, then swap. Omitted keys inherit. Null clears optional slots. Copy demo.json to a new look file and edit only changed slots. A01 keeps its black hair, red glasses and keys while borrowing A05's jacket and hoodie and A03's trousers. The demo also switches hands, feet, shoes and expression. Existing presets remain unchanged.

3.3 For a new design, search existing IDs before modeling. Add only missing parts, record dependencies and write a short preset. Never rename IDs silently. A change to attachment geometry or rest pose requires a new rig version and retesting.

## 4. Acceptance and handoff

4.1 First prove A01 and its demo on one rig. Revert the swap and check the original still matches. Compare front, side, rear, top and sole views. Exercise blink, smile, walk, sit, crouch, reach and raised arms with the same animation tracks. Check glasses through hair, sleeves at wrists, bags through elbows, wide hems over shoes, and neck seams. Check a small vertical frame.

4.2 Only after geometry exists, set asset to its project-relative file and collection reference and status to built. Record fit evidence by signature and add the exact signature to fitVerified after review. Invalidate affected signatures whenever geometry or weights change. The checker trusts these records. It cannot inspect a mesh.

4.3 End each handoff with IDs reused, IDs created, files changed, tests run, unresolved fit issues and next task. The next agent should read this file first. Share these files in the same project so that changes are visible to everyone.

## 5. SAM Studio 3

5.1 Keep personal project exports private. The production ledger is production.json. The current editable version is progress.json when supplied. Compare version numbers before merging a project. The web app saves locally. Export a new project for each transfer. Do not publish private assets or reel frames.

5.2 Use project.json for restoration under Production. Use scene.json for shot order, camera, placement, setting and motion. Actor positions are percentages measured from the top left to the soles. Shot times are seconds. Reuse the preset and swap IDs in each shot. The first six looks have portrait references. The other 34 are original schematic variants. Display names imply no narrative roles.

5.3 Resolve clothing and body variants through catalog.json. A null leftHand or rightHand inherits hands. Clothing dyes and surface treatments are visual guides. The workbench studies are unrigged with approximate contact. Never mark an entry built or approved from a preview. Validate physical fit in Blender and scale in Roblox Studio after approval. Keep private project revisions with their owner.
