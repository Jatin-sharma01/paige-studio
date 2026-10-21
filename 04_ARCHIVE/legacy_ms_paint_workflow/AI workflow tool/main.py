import os
import sys

# Force UTF-8 encoding for Windows terminals to prevent emoji crashes
if sys.stdout.encoding.lower() != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

# Add the current directory to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from config import MODELS
from core.actor_critic import ActorCriticLoop
from prompts.script_prompts import SCRIPT_GENERATOR_PROMPT, SCRIPT_CRITIC_PROMPT
from prompts.scene_prompts import SCENE_GENERATOR_PROMPT, SCENE_CRITIC_PROMPT

def main():
    if len(sys.argv) < 2:
        print("Usage: python main.py 'Your Video Topic'")
        sys.exit(1)
        
    topic = sys.argv[1]
    print(f"\n[START] Starting AI Video Pipeline for topic: '{topic}'")
    
    # Ensure output directory exists
    output_dir = "output"
    os.makedirs(output_dir, exist_ok=True)
    
    # ---------------------------------------------------------
    # STAGE 1: SCRIPT WRITING (Actor-Critic)
    # ---------------------------------------------------------
    print("\n" + "="*50)
    print("STAGE 1: SCRIPT WRITING")
    print("="*50)
    
    script_loop = ActorCriticLoop(
        generator_model=MODELS["script_generator"],
        critic_model=MODELS["script_critic"]
    )
    
    task_prompt = f"Write a complete video script about: {topic}"
    final_script = script_loop.run(
        task_prompt=task_prompt,
        generator_system_prompt=SCRIPT_GENERATOR_PROMPT,
        critic_system_prompt=SCRIPT_CRITIC_PROMPT
    )
    
    script_path = os.path.join(output_dir, "script.md")
    with open(script_path, "w", encoding="utf-8") as f:
        f.write(final_script)
    print(f"[SUCCESS] Script saved to {script_path}")
    
    # ---------------------------------------------------------
    # STAGE 2: PACING (AI Chunker)
    # ---------------------------------------------------------
    print("\n" + "="*50)
    print("STAGE 2: PACING (Line-by-line)")
    print("="*50)
    print("NOTE: Using AI for pacing. (Future upgrade: Python NLP logic)")
    
    pacer_loop = ActorCriticLoop(
        generator_model=MODELS["pacer_generator"],
        critic_model=MODELS["script_critic"] # Use a smart model to evaluate word counts
    )
    
    pacer_task = f"Insert line breaks into this script. Do NOT rewrite the text. Do NOT change a single word. Only add line breaks. Target 8-12 words per line.\n\n<SCRIPT>\n{final_script}\n</SCRIPT>"
    pacer_sys_prompt = "You are a strict text formatter. Your ONLY job is to take the user's text and insert newlines. The target line length is 8 to 12 words, but it is OKAY if a line is 6 to 14 words long IF it makes logical sense and breaks on a natural pause (comma, period). NEVER rewrite or summarize the text. Keep every single original word."
    pacer_crit_prompt = "Check if the text has been completely rewritten. If the text does not match the original story, FAIL IT. Count the words on every line. If any line is shorter than 6 words or longer than 14 words, FAIL IT. If all lines are between 6 and 14 words and the text is perfectly preserved, output exactly PASS."
    
    final_pacing = pacer_loop.run(
        task_prompt=pacer_task,
        generator_system_prompt=pacer_sys_prompt,
        critic_system_prompt=pacer_crit_prompt
    )
    
    pacing_path = os.path.join(output_dir, "line_by_line.md")
    with open(pacing_path, "w", encoding="utf-8") as f:
        f.write(final_pacing)
    print(f"[SUCCESS] Pacing saved to {pacing_path}")

    # ---------------------------------------------------------
    # STAGE 3: SCENE MAPPING (Actor-Critic)
    # ---------------------------------------------------------
    print("\n" + "="*50)
    print("STAGE 3: SCENE MAPPING")
    print("="*50)
    
    scene_loop = ActorCriticLoop(
        generator_model=MODELS["scene_generator"],
        critic_model=MODELS["scene_critic"]
    )
    
    scene_task = f"Map visual scenes for the following lines:\n\n<LINES>\n{final_pacing}\n</LINES>"
    final_scenes = scene_loop.run(
        task_prompt=scene_task,
        generator_system_prompt=SCENE_GENERATOR_PROMPT,
        critic_system_prompt=SCENE_CRITIC_PROMPT
    )
    
    scenes_path = os.path.join(output_dir, "with_scenes.md")
    with open(scenes_path, "w", encoding="utf-8") as f:
        f.write(final_scenes)
    print(f"[SUCCESS] Scenes saved to {scenes_path}")
    
    print("\n[DONE] Pipeline Complete! Check the 'output' folder.")

if __name__ == "__main__":
    main()
