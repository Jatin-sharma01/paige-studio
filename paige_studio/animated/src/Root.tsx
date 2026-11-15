import React from "react";
import { Composition } from "remotion";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { SaladShort, SALAD_FRAMES } from "./videos/salad/Salad";
import { RatsShort, RATS_FRAMES } from "./videos/rats/Rats";
import { PoyaisShort, POYAIS_FRAMES } from "./videos/poyais/Poyais";
import { PenIntro, PEN_FRAMES } from "./videos/pen/Pen";
import { RealMoneyShort, REALMONEY_FRAMES } from "./videos/realmoney/RealMoney";
import { MoonVanishShort, MOONVANISH_FRAMES } from "./videos/moonvanish/MoonVanish";
import { AwakeShort, AWAKE_FRAMES } from "./videos/awake/Awake";
import { EiffelShort, EIFFEL_FRAMES } from "./videos/eiffel/Eiffel";
import { TuvaluShort, TUVALU_FRAMES } from "./videos/tuvalu/Tuvalu";
import { VulovicShort, VULOVIC_FRAMES } from "./videos/vulovic/Vulovic";
import { MolassesShort, MOLASSES_FRAMES } from "./videos/molasses/Molasses";
import { EmuWarShort, EMUWAR_FRAMES } from "./videos/emuwar/EmuWar";
import { KoepckeShort, KOEPCKE_FRAMES } from "./videos/koepcke/Koepcke";
import { YamaguchiShort, YAMAGUCHI_FRAMES } from "./videos/yamaguchi/Yamaguchi";
import { PetrovShort, PETROV_FRAMES } from "./videos/petrov/Petrov";
import { MincemeatShort, MINCEMEAT_FRAMES } from "./videos/mincemeat/Mincemeat";
import { OnodaShort, ONODA_FRAMES } from "./videos/onoda/Onoda";
import { DanceShort, DANCE_FRAMES } from "./videos/dance/Dance";

export const Root: React.FC = () => (
  <>
    <Composition id="BridgeShort" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="SaladShort" component={SaladShort} durationInFrames={SALAD_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="RatsShort" component={RatsShort} durationInFrames={RATS_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="PoyaisShort" component={PoyaisShort} durationInFrames={POYAIS_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="PenIntro" component={PenIntro} durationInFrames={PEN_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="RealMoneyShort" component={RealMoneyShort} durationInFrames={REALMONEY_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="MoonVanishShort" component={MoonVanishShort} durationInFrames={MOONVANISH_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="AwakeShort" component={AwakeShort} durationInFrames={AWAKE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="EiffelShort" component={EiffelShort} durationInFrames={EIFFEL_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="TuvaluShort" component={TuvaluShort} durationInFrames={TUVALU_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="VulovicShort" component={VulovicShort} durationInFrames={VULOVIC_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="MolassesShort" component={MolassesShort} durationInFrames={MOLASSES_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="EmuWarShort" component={EmuWarShort} durationInFrames={EMUWAR_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="KoepckeShort" component={KoepckeShort} durationInFrames={KOEPCKE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="YamaguchiShort" component={YamaguchiShort} durationInFrames={YAMAGUCHI_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="PetrovShort" component={PetrovShort} durationInFrames={PETROV_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="MincemeatShort" component={MincemeatShort} durationInFrames={MINCEMEAT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="OnodaShort" component={OnodaShort} durationInFrames={ONODA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="DanceShort" component={DanceShort} durationInFrames={DANCE_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
