#!/bin/sh
# Point the agent at the OpenAI-style base of its own API, to see what a wrong address looks like.
# Book: Chapter 13, section 13.3
# Run: sh ch13/wrong-address.sh [address]   (needs dsh and a key it can find; the request fails, so nothing is billed)
# The right address, to see the difference, is https://api.deepseek.com/anthropic: the same prompt is answered then.
# region: script
DEEPSEEK_BASE_URL="${1:-https://api.deepseek.com}" dsh --profile headless "Reply with the single word OK and nothing else."
# endregion
