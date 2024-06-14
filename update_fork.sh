#!/bin/bash

# =============================================================================
# Script Name: update_fork.sh
# Description: Automates the process of updating a forked repository by fetching
#              updates from the upstream repository, creating a new branch for
#              the update, merging the updates, and pushing the branch to
#              Bitbucket. The user is then prompted to create a pull request.
# Version: 1.0
# Author: Patryk Golabek
# Date: 2024-06-14
# =============================================================================

# Exit immediately if a command exits with a non-zero status
set -e

# Variables
UPSTREAM_REPO="https://github.com/lobehub/lobe-chat.git"
BRANCH_NAME="update-from-upstream"

# Function to log messages
log() {
    echo "$(date +'%Y-%m-%d %H:%M:%S') - $1"
}

# Ensure you're on the main branch
log "Checking out the main branch."
git checkout main

# Add upstream remote if not already added
if ! git remote | grep -q upstream; then
    log "Adding upstream remote."
    git remote add upstream $UPSTREAM_REPO
else
    log "Upstream remote already exists."
fi

# Fetch the latest changes from upstream
log "Fetching the latest changes from upstream."
git fetch upstream

# Create a new branch for the update
log "Creating a new branch '$BRANCH_NAME' for the update."
git checkout -b $BRANCH_NAME

# Merge upstream changes into the new branch
log "Merging upstream changes into the new branch '$BRANCH_NAME'."
git merge upstream/main -m "Merge upstream changes from 'main' into '$BRANCH_NAME'"

# Push the new branch to Bitbucket
log "Pushing the new branch '$BRANCH_NAME' to Bitbucket."
git push origin $BRANCH_NAME

log "Branch '$BRANCH_NAME' created and pushed to Bitbucket."
log "Please create a pull request in Bitbucket to merge '$BRANCH_NAME' into 'main'."
