#!/bin/sh
# Rebuild app.js and app.css from src/ (run from the gm folder)
cat src/0*.js > app.js
cat src/base.css src/extra.css > app.css
