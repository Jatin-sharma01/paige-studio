from core.openrouter import OpenRouterClient

class ActorCriticLoop:
    """
    Implements the Generator-Evaluator pattern.
    Rule 13: NO DUPLICATE PROCESSES. This single class handles the review loop 
    for Scripts, Pacing, and Scene Mapping.
    """
    def __init__(self, generator_model: str, critic_model: str, max_iterations: int = 3):
        self.client = OpenRouterClient()
        self.generator_model = generator_model
        self.critic_model = critic_model
        self.max_iterations = max_iterations

    def run(self, task_prompt: str, generator_system_prompt: str, critic_system_prompt: str) -> str:
        """
        Executes the Actor-Critic loop until the critic passes or max iterations are reached.
        """
        print(f"--> [GENERATOR] Drafting initial version using {self.generator_model}...")
        current_draft = self.client.generate_completion(
            system_prompt=generator_system_prompt,
            user_prompt=task_prompt,
            model=self.generator_model
        )

        for i in range(self.max_iterations):
            print(f"--> [CRITIC] Reviewing draft (Iteration {i+1}/{self.max_iterations}) using {self.critic_model}...")
            
            critic_task = (
                f"Review this draft against your system rules:\n\n"
                f"<DRAFT>\n{current_draft}\n</DRAFT>\n\n"
                f"If the draft perfectly follows all rules and has zero errors, reply EXACTLY with the single word 'PASS'. "
                f"If there are any errors, list them clearly and explain how to fix them. DO NOT reply with 'PASS' if there are errors."
            )

            critic_evaluation = self.client.generate_completion(
                system_prompt=critic_system_prompt,
                user_prompt=critic_task,
                model=self.critic_model,
                temperature=0.0 # Critic should be highly deterministic
            )

            if critic_evaluation.strip().upper() == "PASS":
                print("--> [CRITIC] Approved! Draft is clean.")
                return current_draft
            
            print(f"--> [CRITIC] Found issues:\n{critic_evaluation}\n")
            print("--> [GENERATOR] Rewriting draft to fix issues...")
            
            rewrite_prompt = (
                f"Here is the original task:\n{task_prompt}\n\n"
                f"Here was your draft:\n{current_draft}\n\n"
                f"The Critic Agent reviewed your draft and found these errors:\n{critic_evaluation}\n\n"
                f"Please rewrite the entire draft. Fix EVERY error listed by the Critic. Do not complain, just output the corrected draft."
            )
            
            current_draft = self.client.generate_completion(
                system_prompt=generator_system_prompt,
                user_prompt=rewrite_prompt,
                model=self.generator_model
            )

        print("--> [WARNING] Max iterations reached without a 'PASS' from the Critic. Returning best effort.")
        return current_draft
