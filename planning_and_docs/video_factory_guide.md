# 🚀 The Ultimate AI Video Factory Guide
**How to create a viral history video from scratch (Even a 10-year-old can do this!)**

Welcome! If you are reading this, you are about to learn how to use an automated AI pipeline to create faceless, MS Paint-style history videos. The heavy lifting is done by AI, and you just get to be the director. 

Here is exactly how to set everything up and run the factory.

---

## 🛠️ Phase 1: The Setup

Before you make a video, you need to set up your tools. 

### 1. Install Antigravity (Your AI Assistant)
Antigravity is the AI brain that writes your scripts, plans your scenes, and creates your image prompts.
1. Open your code editor (like VS Code or Cursor).
2. Install the **Gemini / Antigravity** extension.
3. Open the chat window and say: *"Hello! I want to make a video."* Antigravity will know exactly what to do.

### 2. Install the Google Flow Extension
This is a custom browser extension used to generate hundreds of MS Paint images automatically.
1. Open Google Chrome.
2. Go to `chrome://extensions/`.
3. Turn on **"Developer mode"** (top right corner).
4. Click **"Load unpacked"** and select the folder containing your `auto-flow-chrome` extension.
5. The extension is now ready to bulk-download your images!

### 3. Install DaVinci Resolve
This is the video editing software where everything comes together. It's completely free to download and use.

---

## 🎬 Phase 2: Making a Video (Step-by-Step)

Once your tools are ready, follow these exact steps every time you want to make a new video.

### Step 1: Tell Antigravity What You Want
1. Open Antigravity in your editor.
2. Type this exact command into the chat:
   ```
   /create-video video 5
   ```
   *(Change the number to whichever video you are making!)*
3. **What happens next:** Antigravity will automatically write a 15-minute script, break it down into 2-second chunks, map out every single visual scene, and write 300+ image prompts for you. 

### Step 2: Generate the Images
Antigravity just created a file for you called `image_prompts.txt`. Now it's time to turn those words into pictures.
1. Open the **Google Flow** website in Chrome.
2. Click on your **Auto Flow Extension**.
3. Copy all the text inside `image_prompts.txt` and paste it into the extension.
4. Hit **Start**. The extension will automatically generate every single image and download them to your computer as `001.jpg`, `002.jpg`, `003.jpg`, etc.

### Step 3: Rename the Images (The Magic Trick)
When DaVinci Resolve imports images, it's really helpful to know what the image actually is (instead of just `001.jpg`).
1. Open your terminal/command prompt.
2. Run this quick Python script:
   ```bash
   python rename_images.py
   ```
3. **What happens next:** The script looks at your images and renames them to match the script (e.g., `001 - A stickman holding a dollar sign.jpg`). Now you know exactly where each image belongs!

### Step 4: Generate the Voiceover & Subtitles
Now we need someone to read the script!
1. Open **ElevenLabs** (elevenlabs.io).
2. Copy and paste the text from your `script.md` file (or just the final story parts).
3. Pick a strong, engaging voice and click generate to get your high-quality AI voiceover (`.mp3`).
4. (Optional) Run the **Subtitle Creator** app to automatically turn that audio into a captions file for your video.

### Step 5: Put It All Together (Assembly)
This is where the magic happens.
1. Open **DaVinci Resolve**.
2. Drag and drop your **Audio Voiceover** onto the timeline.
3. Drag and drop your **Renamed Images** onto the timeline. 
4. Because Antigravity perfectly paced the script (2-3 seconds per line), the images should naturally snap into place with the audio!
5. Add some background music, hit **Export**, and you are done!

---

## 🛑 Golden Rules to Remember

- **Never write prompts manually:** Always let Antigravity generate the `image_prompts.txt` file. It knows the secret rules to make sure the scenes match perfectly.
- **Check the Thumbnails:** Antigravity will generate 5 different thumbnail ideas for you. Always pick the most dramatic one!
- **Trust the Pacing:** The script is written in 6-8 word chunks on purpose. It keeps the video moving fast so viewers don't get bored. 

Happy creating! 🎉
