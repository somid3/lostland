#!/bin/bash
# Upkeep every 20 minutes: new leads -> candidates and queue, moving off-topic channels back,
# setting aside one-hit channels and putting likely songs first (reorder_queue.py), rule triage, judging batches, the two site lists (site_lists.py); restarts the fetcher after a big demotion. Stops when STOP exists. Log: raw/hourly.log
cd "$(dirname "$0")/.." || exit 1
P=${PY:-/opt/homebrew/bin/python3.15}
while [ ! -f STOP ]; do
  echo "== $(date '+%F %T')"
  $P scripts/promote.py && $P scripts/demote_noise.py && $P scripts/reorder_queue.py && $P scripts/triage.py && $P scripts/make_batches.py 200 80; $P scripts/site_lists.py
  # the fetcher reads queue order only at start: restart it when many videos moved back
  if [ "$(cat raw/demoted.last 2>/dev/null || echo 0)" -gt 500 ] && [ ! -f HALT ] && [ ! -f STOP ]; then
    pkill -f "fetch_meta.py 5"; sleep 5
    nohup scripts/fetch_meta.py 5 > raw/fetch.log 2>&1 &
    echo "restarted fetcher after demotion"; echo 0 > raw/demoted.last
  fi
  for i in $(seq 120); do [ -f STOP ] && exit 0; sleep 10; done
done
