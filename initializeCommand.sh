#!/usr/bin/env bash

docker run --rm --user "$(id -u):$(id -g)" -e HOME=/tmp -v "${localWorkspaceFolder}:/w" -w /w \
    node:26-trixie sh -c "SKIP_CLEAN=YES npm install && npx wayuse build"
