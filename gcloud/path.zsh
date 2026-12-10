#!/bin/sh
# Components installed with `gcloud components install` (for example
# gke-gcloud-auth-plugin) live here when gcloud comes from the gcloud-cli cask.
if [ -d /opt/homebrew/share/google-cloud-sdk/bin ]; then
  export PATH="/opt/homebrew/share/google-cloud-sdk/bin:$PATH"
fi
