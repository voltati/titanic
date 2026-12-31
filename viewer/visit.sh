#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# Opens the built ship for a visitor. It only serves files and does not take the team's heavy lock.
cd "$(dirname "$0")" && exec nice -n 5 node serve.mjs
