# Original documentary animation

## Approved visual direction — 10 November 2026

Owner approved the illustrated character/environment concept in `approved_visual_direction.png`: "yea we can have this type of animation".

This approves the art direction, not the quality of an animation implementation that does not yet exist. The reference was generated in this conversation with the built-in image-generation tool, from a text prompt with no Noesis assets or external character references. It is conceptual illustration, not historical evidence.

## Visual requirements

- Fully drawn adult characters: filled limbs, clothing, hands, shoes, distinctive silhouettes and expressive faces.
- Editorial illustration with restrained outlines, cel shading and subtle texture. Serious documentary tone.
- Environments with foreground, architecture, ground contact, lighting and depth.
- Crowds vary in body shape, age, appearance, clothing, pose and action. Avoid synchronized clone motion.
- Develop original art, scene designs and animation assets. No importing Noesis characters or animation assets. The legacy stickman demo is rejected.
- The bank image establishes a visual style; its location, era, signage and cast are fictional and must not be used as evidence for a real event.

## First implementation milestone

A short silent bank-queue demonstration, isolated from production episodes:

1. Establish a queue and doorway, with independently staged foreground and background figures.
2. One person walks toward the end of the queue with alternating planted feet and weight shift.
3. Two waiting characters turn toward one another and make a restrained conversational gesture.
4. An employee opens the way; the front person advances and the queue follows with staggered timing.
5. Cut closer to the interaction; avoid using a drifting still image as a substitute for animation.

Start with one foreground character and a walk/turn test before constructing the whole crowd. Compare rendered proportions, clothing joints and face continuity to the reference. Do not claim the concept's quality is achieved until the rendered movement supports it.

## Asset and implementation plan

- Background artwork must have a clean plate with no baked-in people; moving doors and foreground occluders are separate assets.
- Character artwork needs separate torso, pelvis, upper/lower arms, hands, upper/lower legs, shoes, head and face variants, with consistent overlap at joints.
- Begin with a side/three-quarter walking orientation. A flat cutout cannot convincingly rotate through arbitrary viewpoints; make directional variants before adding turns.
- Keep art definitions, joint pivots and attachment points distinct from action timing. Actions should be reusable across compatible bodies.
- Crowd placement needs deterministic seeds, depth sorting, spacing and staggered action schedules. Near figures get more detail; distant figures can use simpler silhouettes while retaining filled bodies.
- Reuse generic fictional roles; historical likenesses and period details require separate source-backed treatment.
- Isolate the new renderer from legacy rigs. Define an additive integration proposal before changing production scene schemas; existing episodes must continue to load.
- Keep preview fixtures outside active episode scenes. Render short clips only; inspect foot contact, hand contact, joint seams, occlusion and crowd collisions.

## Status

Approved: visual concept.
Saved: reference and implementation plan.
Not built: production character assets, new renderer, articulated walk cycle, animated environment, crowd system, narrated episode integration.
