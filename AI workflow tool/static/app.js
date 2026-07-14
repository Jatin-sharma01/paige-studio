window.addEventListener('DOMContentLoaded', async () => {
    // Populate projects dropdown
    try {
        const res = await fetch('/api/get_projects');
        const data = await res.json();
        if (data.projects) {
            const select = document.getElementById('project-select');
            data.projects.forEach(p => {
                const opt = document.createElement('option');
                opt.value = p;
                opt.innerText = p;
                select.appendChild(opt);
            });
        }
    } catch (e) {
        console.error("Failed to load projects", e);
    }

    // Voice Fetching Logic
    async function loadVoices() {
        const voiceSelect = document.getElementById('voice-select');
        voiceSelect.innerHTML = '<option value="">-- Fetching Voices... --</option>';
        try {
            const res = await fetch('/api/audio/voices');
            const data = await res.json();
            if (data.status === 'success' && data.voices.length > 0) {
                voiceSelect.innerHTML = '<option value="">-- Select Voice --</option>';
                data.voices.forEach(v => {
                    const opt = document.createElement('option');
                    opt.value = v.voice_id;
                    opt.textContent = v.name || v.voice_id;
                    voiceSelect.appendChild(opt);
                });
            } else {
                voiceSelect.innerHTML = '<option value="">-- Error: OmniVoice not running or no voices --</option>';
            }
        } catch (e) {
            console.error("Failed to fetch voices");
            voiceSelect.innerHTML = '<option value="">-- Error: Could not connect to backend --</option>';
        }
    }

    // Call on load
    loadVoices();

    // Attach to refresh button
    document.getElementById('btn-refresh-voices').addEventListener('click', (e) => {
        e.preventDefault();
        loadVoices();
    });

    // Tab Navigation Logic
    const navItems = document.querySelectorAll('.nav-item');
    const tabContents = document.querySelectorAll('.tab-content');

    navItems.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all buttons and contents
            navItems.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));

            // Add active class to clicked button and target content
            btn.classList.add('active');
            const targetId = btn.getAttribute('data-target');
            document.getElementById(targetId).classList.add('active');
        });
    });
});

document.getElementById('project-select').addEventListener('change', async (e) => {
    const pName = e.target.value;
    if (!pName) return;
    
    document.getElementById('project-input').value = pName;
    
    try {
        const res = await fetch('/api/load_project', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ project_name: pName })
        });
        const data = await res.json();
        
        if (data.script) {
            document.getElementById('script-output').value = data.script;
            const status = document.getElementById('s1-status');
            status.innerText = "Loaded";
            status.className = "status-badge success";
        }
        if (data.pacing) {
            document.getElementById('pacing-output').value = data.pacing;
            const status = document.getElementById('s2-status');
            status.innerText = "Loaded";
            status.className = "status-badge success";
        }
        if (data.scenes) {
            document.getElementById('scene-output').value = data.scenes;
            const status = document.getElementById('s3-status');
            status.innerText = "Loaded";
            status.className = "status-badge success";
        }
    } catch (error) {
        console.error(error);
    }
});

document.getElementById('btn-clear-all').addEventListener('click', () => {
    if(!confirm("Are you sure you want to completely reset the workspace? All unsaved text will be lost.")) return;
    
    document.getElementById('project-input').value = "";
    document.getElementById('file-upload').value = "";
    
    document.getElementById('script-output').value = "";
    document.getElementById('pacing-output').value = "";
    document.getElementById('scene-output').value = "";
    document.getElementById('audio-output').value = "";
    
    document.querySelectorAll('.status-badge').forEach(badge => {
        badge.innerText = "Waiting";
        badge.className = "status-badge";
    });
});

document.getElementById('btn-create-folder').addEventListener('click', async () => {
    const projectName = document.getElementById('project-input').value;
    if (!projectName) {
        alert("Please enter a Project Folder Name.");
        return;
    }

    try {
        const response = await fetch('/api/create_folder', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ project_name: projectName })
        });
        
        const data = await response.json();
        alert(data.message);
    } catch (error) {
        alert("Error: " + error.message);
    }
});

document.getElementById('file-upload').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        document.getElementById('script-output').value = e.target.result;
        const status = document.getElementById('s1-status');
        status.innerText = "Loaded from file";
        status.className = "status-badge success";
    };
    reader.readAsText(file);
});

// Stage 1
document.getElementById('btn-save-script').addEventListener('click', async () => {
    const projectName = document.getElementById('project-input').value;
    const scriptText = document.getElementById('script-output').value;
    
    if (!projectName) {
        alert("Please set a Project Folder name in the 'Project Setup' tab first!");
        return;
    }
    if (!scriptText) {
        alert("Please paste a script into the editor first!");
        return;
    }

    const statusBadge = document.getElementById('s1-status');
    statusBadge.innerText = "Saving...";
    statusBadge.className = "status-badge processing";

    try {
        const res = await fetch('/api/save_script', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ project_name: projectName, script: scriptText })
        });

        const data = await res.json();
        if (data.status === 'success') {
            statusBadge.innerText = "Saved";
            statusBadge.className = "status-badge success";
        } else {
            statusBadge.innerText = "Error";
            statusBadge.className = "status-badge error";
            alert("Error: " + data.message);
        }
    } catch (e) {
        console.error(e);
        statusBadge.innerText = "Error";
        statusBadge.className = "status-badge error";
        alert("Failed to connect to server.");
    }
});

// Stage 2
document.getElementById('btn-stage2').addEventListener('click', async () => {
    const script = document.getElementById('script-output').value;
    const projectName = document.getElementById('project-input').value;
    if (!script || !projectName) {
        alert("Please ensure the script is loaded and Project Folder Name is set.");
        return;
    }

    const btn = document.getElementById('btn-stage2');
    const status = document.getElementById('s2-status');
    const output = document.getElementById('pacing-output');

    btn.disabled = true;
    btn.innerText = "Chunking text...";
    status.innerText = "Processing";
    status.className = "status-badge processing";

    try {
        const response = await fetch('/api/stage2', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ script: script, project_name: projectName })
        });
        
        const data = await response.json();
        output.value = data.output;
        
        status.innerText = "Success";
        status.className = "status-badge success";
        btn.innerText = "Run Auto-Pacer (NLP)";
    } catch (error) {
        output.value = "Error: " + error.message;
        status.innerText = "Failed";
        status.className = "status-badge error";
    } finally {
        btn.disabled = false;
    }
});

// Stage 3
document.getElementById('btn-stage3').addEventListener('click', async () => {
    const pacing = document.getElementById('pacing-output').value;
    const projectName = document.getElementById('project-input').value;
    if (!pacing || !projectName) {
        alert("Please ensure pacing is generated and Project Folder Name is set.");
        return;
    }

    const btn = document.getElementById('btn-stage3');
    const status = document.getElementById('s3-status');
    const output = document.getElementById('scene-output');

    btn.disabled = true;
    btn.innerText = "Mapping Scenes...";
    status.innerText = "Processing";
    status.className = "status-badge processing";

    try {
        const response = await fetch('/api/stage3', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ pacing: pacing, project_name: projectName })
        });
        
        const data = await response.json();
        output.value = data.output;
        
        status.innerText = "Success";
        status.className = "status-badge success";
        btn.innerText = "Generate Scene Prompts";
    } catch (error) {
        output.value = "Error: " + error.message;
        status.innerText = "Failed";
        status.className = "status-badge error";
    } finally {
        btn.disabled = false;
    }
});

// Stage 4: Audio Generation
document.getElementById('btn-browse-chunks').addEventListener('click', async () => {
    try {
        const res = await fetch('/api/browse_file');
        const data = await res.json();
        if (data.status === 'success' && data.file_path) {
            document.getElementById('chunks-path-input').value = data.file_path;
        }
    } catch (e) {
        console.error(e);
        alert("Failed to open file browser.");
    }
});

document.getElementById('btn-stage4').addEventListener('click', async () => {
    const projectName = document.getElementById('project-input').value;
    const voiceId = document.getElementById('voice-select').value;
    const customChunksPath = document.getElementById('chunks-path-input').value;
    
    if (!projectName && !customChunksPath) {
        alert("Please set a Project Folder name in the 'Project Setup' tab, OR provide a custom Chunks Path.");
        return;
    }
    if (!voiceId) {
        alert("Please select a Voice Profile.");
        return;
    }

    const btn = document.getElementById('btn-stage4');
    const status = document.getElementById('s4-status');
    const output = document.getElementById('audio-output');

    btn.disabled = true;
    btn.textContent = "Generating Audio...";
    status.textContent = "Processing";
    status.className = "status-badge processing";
    output.value = "Starting audio generation via OmniVoice. This may take a while...\n\n";

    try {
        const res = await fetch('/api/audio/generate', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
                project_name: projectName,
                voice_id: voiceId,
                chunks_path: document.getElementById('chunks-path-input').value,
                merge_audio: document.getElementById('merge-audio-check').checked
            })
        });
        const data = await res.json();
        
        if (data.status === 'success') {
            status.textContent = "Success";
            status.className = "status-badge success";
            output.value += data.results.join("\n");
            
            // Ask for cleanup if merge was successful
            if (data.merged_file) {
                setTimeout(async () => {
                    if (confirm("Merge successful! Do you want to delete all the individual audio chunks to save space?")) {
                        try {
                            const cleanupRes = await fetch('/api/audio/cleanup', {
                                method: 'POST',
                                headers: {'Content-Type': 'application/json'},
                                body: JSON.stringify({
                                    chunks_dir: data.chunks_dir,
                                    keep_file: data.merged_file
                                })
                            });
                            const cleanupData = await cleanupRes.json();
                            if (cleanupData.status === 'success') {
                                output.value += "\n\n" + cleanupData.message;
                            }
                        } catch(e) {
                            console.error(e);
                        }
                    }
                }, 500); // slight delay so UI updates first
            }
        } else {
            throw new Error(data.message || "Failed to generate audio.");
        }
    } catch (err) {
        status.textContent = "Error";
        status.className = "status-badge error";
        alert(err.message);
        output.value += "\nError: " + err.message;
    } finally {
        btn.disabled = false;
        btn.textContent = "Start OmniVoice Engine";
    }
});
