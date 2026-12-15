# State

## Now

[Public SAM Studio](site/sam-studio/README.md) includes the modular catalog and cast studies for review.

Phase 1 is ready for Sam’s review. Studio and Blender work awaits sign-off.

## Working now

Codex — A01 portrait and 3D study in SAM Studio.

Codex — Phase 1 visual revision in site/ and planning/.

## Next

1. Sam reads `docs/claude-audit.md` and answers its section 12. Blender and Studio production waits for that yes.
2. Sam reviews `site/index.html` and settles `planning/questions.md`.
3. Claude starts the Studio scale and lighting test after Sam signs off the look.

## Log

- 2026-12-15 (claude): Rounds 6 to 9 on A04 Clover and A06 Echo, each comparing the portrait and the model side by side (new `fit.py heads`). A04: long locks use a painted strand island (no ladders), face-framing locks cover the cheeks, hair now falls over the ears so side views show hair, the crown ledge and speckles are gone, and a black streak from a back-face UV bug is fixed. A06: cups rounder, lower and in front of the hair, band visible from the side, shadow under the chin, narrower neck. Overall front match A04 0.953 (head 0.958), A06 0.954 (head 0.913). Lessons 1.17 to 1.24 added. A01 and A03 outputs byte-identical; check.cjs, AvatarKit/test.cjs and the Blender conversion pass. Not pushed: Sam said not yet.
- 2026-12-15 (claude): Sam said A04 and A06 still looked bad. Round 5 judged them in studio-quality renders (new sam-portrait-fit/scripts/studio.cjs, 8 yaws plus a head zoom). A04: removed the dark tabs at the temples, gave the satchel leather sides, laid the strap on the sweater and filled the under-hair layers over the sleeves. A06: the headphone band now shows as a silver arc over the hair, the cups have a rim and seam ring, and the vest back is plain knit instead of a mirrored copy of the front. Overall front match A04 0.949, A06 0.953. Lessons 1.12 to 1.16 added to the skill. A01, A01 classic and A03 outputs are byte-identical; check.cjs, AvatarKit/test.cjs and the Blender conversion pass. Not pushed: Sam said not yet.
- 2026-12-14 (claude): Sam asked for more fix rounds on A04 Clover and A06 Echo. Four measured rounds: overall front match 0.930 to 0.951 (A04) and 0.926 to 0.955 (A06). Added fit.py and a fix-round section to sam-portrait-fit. A01, A01 classic and A03 outputs are byte-identical. check.cjs, AvatarKit/test.cjs and the Blender conversion pass. Refreshed A04-*.png, A06-*.png and the GLB and blend exports. Not pushed: Sam said not yet.
- 2026-12-14 (claude): Added the sam-portrait-fit skill (.claude/skills/sam-portrait-fit). Reproduced A01, A01 classic and A03 with review.cjs and review_blender.py; outputs match the published plates. Added a portraitAtlases registry and fitted A04 Clover and A06 Echo from their portraits (A04-*.png, A06-*.png, A04-Clover.glb, A06-Echo.glb). A01, A01 classic and A03 outputs are byte-identical after the change. check.cjs and AvatarKit/test.cjs pass. Sam should review A04 and A06 from every angle. The cast ZIP is not refreshed yet.
- 2026-12-14 (codex): Sam requested publishing the studio and Claude handoff. This supersedes the pending A01 jacket release note. Tapered Haze's jaw, adjusted neck and hair, reviewed both profiles and refreshed the archive. See [Claude handoff](site/sam-studio/CLAUDE-HANDOFF.md). Tested review.cjs and review_blender.py for both A01 outfits and A03. Claude should create and trial the skill. Sam should review A03-jaw.png and A03-profiles.png. No production rig approval.

- 2026-12-14 (codex): Rebuilt A03 Haze with lilac hair, headphones, tag and layered clothes. Open #review-A03. Checked studio builds, recipes, UVs, archive and GLB reimport. Review fringe, ear cups and seams at profile. Unrigged. Local history still includes the unpublished A01 jacket.

- 2026-12-14 (codex): Removed the A01 keyring and restored the denim underneath. Verified the archive, browser and GLB. Keys remain optional. Jacket distribution still pending.

- 2026-12-14 (codex): A01 uses outer.black_hooded_jacket with an inferred hood back and pocket pose. Original outer.burgundy_track still available. Verified both studio builds, switch and reset, updated cast ZIP and Blender GLB reimport. The new texture samples an owner-supplied jacket photo. Review distribution permission before public release.

- 2026-12-14 (codex): Corrected the duplicate A01 face at oblique angles. Separate eyes, skin, frame, brows and mouth. Verified #face-A01 close-up, atlas bounds, browser downloads and Blender GLB reimport. Review fringe overlap and shading. Still unrigged.

- 2026-12-14 (codex): Redline second pass adds swept rear hair, new sleeve and side UVs, cuffs, rear pockets, contact shading and a three-quarter review camera. Rechecked both browser builds, export ZIPs, Blender GLB round trip and recipe and projection tests. Review side seams and the glasses at close range. Still an unrigged study.

- 2026-12-14 (codex): A01 Redline portrait study added to SAM Studio with textured OBJ, Blender, GLB and updated cast ZIP. Open #review-A01 for comparison. Checked browser downloads, Blender import and GLB round trip, all presets and motion tests. Review hair, profile and sleeve seams before extending to A02. Side and back inferred. Swaps use simpler meshes. Rig and physical fit pending.

- 2026-12-14 (codex): Refit A05 to the original portrait, including locs, cap, jacket, hoodie and cargo studies. Updated A05 in the cast ZIP and added Compare art for the original six unedited presets. Checked A05 poses, views, OBJ and Phonk swaps. Review the front against the portrait. Side and rear shapes remain inferred and production still awaits approval.

- 2026-12-14 (codex): Added the Phonk tab, 8 looks and 32 separate wardrobe parts. Run node check.cjs in site/sam-studio. Sam can review the cuts and try holding shoes before applying a look. Claude can read catalog.phonk for the swap IDs. Mesh names are proposed identifiers and all pieces remain planned pending fit checks.

- 2026-12-13 (claude): Audited SAM Studio at b1bebd9 in `docs/claude-audit.md`. All five validation commands pass. Main findings: 251 IDs come to about 117 study shapes, study proportions differ from the concept lineup, faces need a 2D decal system, and `block_v1` should become a true Roblox R15 rig with layered clothing. Codex's next list is in section 10, mine in section 11. FOGLINE files to remove are listed in section 8, not deleted. No Codex files changed.

- 2026-12-13 (codex): Sam approved public release of the original SAM Studio designs, superseding the earlier private-only instruction for these files. Added site/sam-studio with source, a static app, AvatarKit and SAM-Cast-40.zip. Reel captures and personal session exports stay private. Ran node build.cjs, node AvatarKit/test.cjs and node check.cjs with a fresh export. All 200 study files matched. Review swaps and shots before production.

- 2026-12-13 (codex): SAM Studio planning uses a separate private handoff. Keep design files and third-party reel frames out of this public repository. Claude should read the owner-provided export’s START-HERE.md and AGENTS.md, use the IDs and dependencies in production.json, compare changes.json with look.json, and return build notes for review. A study is not model approval. Sam should review outfit swaps and the vertical shot sequence before production.

- 2026-12-13 (codex): Pushed five planning documents and six offline look plates. Checked browser layouts and all 11 view selections. Sam should review dawn at 6:40 and the nine cuts, both cousin silhouettes, and the hotel and rail crossings. Next is sign-off before Claude starts assets 1 and 2. PLAN section 3 names seven material families for eight variants. Proposed separate moss wall and paving stone, with one tintable tin. The face-to-body reveal uses a pullback. No production assets or reel frames imported.

- 2026-12-13 (claude): repo set up. Reel study, both asset lists, series brief, option 2 plan, agent rules and the Codex starter prompt. Reel frames held back because the repo is public.
