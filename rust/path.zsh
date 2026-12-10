#!/bin/sh

# If npm is installed this will provide basic npm ZSH completion.
#
#  See: https://docs.npmjs.com/cli/completion#synopsis
if [ -s "$HOME/.cargo/env" ]; then
  source "$HOME"/.cargo/env
fi
