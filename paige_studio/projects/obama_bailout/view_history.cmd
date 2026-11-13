@echo off
pushd "%~dp0..\.."
echo Open http://127.0.0.1:4332/?chapter=2 in your browser.
echo Leave this window running. Press Ctrl+C to stop the preview.
node node_modules\vite\bin\vite.js --config projects\obama_bailout\scratch\history_preview.vite.ts --host 127.0.0.1 --port 4332 --strictPort
popd
