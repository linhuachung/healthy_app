#!/usr/bin/env bash
exec bash "$(dirname "$0")/../../seed-data.sh" "$1" training
