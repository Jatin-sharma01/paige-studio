import {Composition, registerRoot,type CalculateMetadataFunction} from 'remotion';
import {CharacterProof} from '../src/original/scenes/studies/CharacterProof';
import {StreetProof} from '../src/original/scenes/environments/StreetProof';
import {HeadProof} from '../src/original/scenes/studies/HeadProof';
import {DirectionProof} from '../src/original/scenes/studies/DirectionProof';
import {MotionProof} from '../src/original/scenes/studies/MotionProof';
import {ClothingProof} from '../src/original/scenes/studies/ClothingProof';
import {HandshakeProof} from '../src/original/scenes/interactions/HandshakeProof';
import {ExchangeProof} from '../src/original/scenes/interactions/ExchangeProof';
import {LobbyProof} from '../src/original/scenes/environments/LobbyProof';
import {WardrobeProof} from '../src/original/scenes/studies/WardrobeProof';
import {HistoricalProof} from '../src/original/scenes/environments/HistoricalProof';
import {ToolProof} from '../src/original/scenes/interactions/ToolProof';
import {PickupProof} from '../src/original/scenes/interactions/PickupProof';
import {ReadingProof} from '../src/original/scenes/interactions/ReadingProof';
import {WritingProof} from '../src/original/scenes/interactions/WritingProof';
import {CartProof} from '../src/original/scenes/transport/CartProof';
import {BodyFitProof} from '../src/original/scenes/studies/BodyFitProof';
import {RecipeProof,WorkflowProof} from '../src/original/scenes/SceneRecipe';
import {BailoutMechanismProof} from '../src/original/scenes/explainers/BailoutMechanismProof';
import {CarryProof} from '../src/original/scenes/transport/CarryProof';
import {CrateCounterProof} from '../src/original/scenes/interactions/CrateCounterProof';
import {TurnProof} from '../src/original/scenes/studies/TurnProof';
import {HostProof} from '../src/original/scenes/documentary/HostProof';
import {StageProof} from '../src/original/scenes/documentary/StageProof';
import {recipeFrames,type RecipeOptions} from '../../library/original/recipes';
const recipeMetadata:CalculateMetadataFunction<{recipeId?:string;options?:RecipeOptions}>=({props})=>({durationInFrames:recipeFrames(props.recipeId ?? 'bank-review',props.options)});
registerRoot(() => <>
  <Composition id="OriginalCivicQueueProof" component={RecipeProof} defaultProps={{recipeId:'civic-queue'}} width={1600} height={900} fps={30} durationInFrames={181}/>
  <Composition id="OriginalSalonGreetingProof" component={RecipeProof} defaultProps={{recipeId:'salon-greeting'}} width={1600} height={900} fps={30} durationInFrames={181}/>
  <Composition id="OriginalTurnProof" component={TurnProof} width={1600} height={900} fps={30} durationInFrames={181}/>
  <Composition id="OriginalPaigeHostProof" component={HostProof} width={1920} height={1080} fps={30} durationInFrames={360}/>
  <Composition id="OriginalCivicTrafficProof" component={RecipeProof} defaultProps={{recipeId:'civic-crossing'}} width={1600} height={900} fps={30} durationInFrames={181}/>
  <Composition id="OriginalSeatProof" component={RecipeProof} defaultProps={{recipeId:'civic-seated-rest'}} width={1600} height={900} fps={30} durationInFrames={181}/>
  <Composition id="OriginalKneelTransitionProof" component={RecipeProof} defaultProps={{recipeId:'civic-kneel'}} width={1600} height={900} fps={30} durationInFrames={181}/>
  <Composition id="OriginalCivicCrowdProof" component={RecipeProof} defaultProps={{recipeId:'civic-gathering'}} width={1600} height={900} fps={30} durationInFrames={181}/>
  <Composition id="OriginalStageProof" component={StageProof} width={1920} height={1080} fps={30} durationInFrames={240} />
  <Composition id="OriginalCrateCounterProof" component={CrateCounterProof} width={1600} height={900} fps={30} durationInFrames={180} />
  <Composition id="OriginalCarryJourneyProof" component={CarryProof} defaultProps={{mode:'journey' as const}} width={1600} height={900} fps={30} durationInFrames={180} />
  <Composition id="OriginalCarryProof" component={CarryProof} width={1600} height={900} fps={30} durationInFrames={180} />
  <Composition id="OriginalBailoutMechanismProof" component={BailoutMechanismProof} width={1600} height={900} fps={30} durationInFrames={294} />
  <Composition id="OriginalRecipeProof" component={RecipeProof} defaultProps={{recipeId:'bank-review'}} width={1600} height={900} fps={30} durationInFrames={181}
    calculateMetadata={recipeMetadata} />
  <Composition id="OriginalWorkflowProof" component={WorkflowProof} width={1600} height={900} fps={30} durationInFrames={540} />
  <Composition id="OriginalBodyFitProof" component={BodyFitProof} width={1600} height={900} fps={30} durationInFrames={240} />
  <Composition id="OriginalCartProof" component={CartProof} width={1600} height={900} fps={30} durationInFrames={180} />
  <Composition id="OriginalWritingProof" component={WritingProof} width={1600} height={900} fps={30} durationInFrames={180} />
  <Composition id="OriginalSigningProof" component={WritingProof} defaultProps={{style:'mark' as const}} width={1600} height={900} fps={30} durationInFrames={180} />
  <Composition id="OriginalReadingProof" component={ReadingProof} width={1600} height={900} fps={30} durationInFrames={180} />
  <Composition id="OriginalPickupProof" component={PickupProof} width={1600} height={900} fps={30} durationInFrames={180} />
  <Composition id="OriginalHammerProof" component={ToolProof} width={1600} height={900} fps={30} durationInFrames={180} />
  <Composition id="OriginalToolCarryProof" component={ToolProof} defaultProps={{mode:'carry' as const}} width={1600} height={900} fps={30} durationInFrames={180} />
  <Composition id="OriginalWardrobeProof" component={WardrobeProof} width={1600} height={900} fps={30} durationInFrames={180} />
  <Composition id="OriginalHistoricalProof" component={HistoricalProof} width={1600} height={900} fps={30} durationInFrames={360} />
  <Composition id="OriginalLobbyProof" component={LobbyProof} width={1600} height={900} fps={30} durationInFrames={240} />
  <Composition id="OriginalLobbyEditProof" component={LobbyProof} defaultProps={{edited:true}} width={1600} height={900} fps={30} durationInFrames={240} />
  <Composition id="OriginalExchangeProof" component={ExchangeProof} width={1280} height={900} fps={30} durationInFrames={180} />
  <Composition id="OriginalPaperExchangeProof" component={ExchangeProof} defaultProps={{kind:'paper' as const}} width={1280} height={900} fps={30} durationInFrames={180} />
  <Composition id="OriginalCharacterProof" component={CharacterProof} width={1280} height={900} fps={30} durationInFrames={180} />
  <Composition id="OriginalStreetProof" component={StreetProof} width={1280} height={900} fps={30} durationInFrames={180} />
  <Composition id="OriginalHeadProof" component={HeadProof} width={1280} height={900} fps={30} durationInFrames={120} />
  <Composition id="OriginalDirectionProof" component={DirectionProof} width={1280} height={900} fps={30} durationInFrames={120} />
  <Composition id="OriginalMotionProof" component={MotionProof} width={1280} height={900} fps={30} durationInFrames={180} />
  <Composition id="OriginalClothingProof" component={ClothingProof} width={1280} height={900} fps={30} durationInFrames={180} />
  <Composition id="OriginalHandshakeProof" component={HandshakeProof} width={1280} height={900} fps={30} durationInFrames={180} />
</>);
