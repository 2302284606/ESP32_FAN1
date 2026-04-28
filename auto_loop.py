#!/usr/bin/env python3
# -*- coding: utf-8 -*-

"""
Auto Loop Test Script
Continuously run tests for Trae auto code generation
"""

import sys
import time
import os

os.chdir(r"f:\2")

from git.run_test import runTest

def main():
    print("=" * 60)
    print("Auto Loop Test Script v1.0")
    print("=" * 60)
    print(f"Start Time: {time.strftime('%Y-%m-%d %H:%M:%S')}")
    print("=" * 60)

    iteration = 0
    while True:
        iteration += 1
        print(f"[Iteration #{iteration}] Starting test...")
        
        try:
            result = runTest()
            
            if result.get('pass', False):
                print("[PASS] Test passed OK")
            else:
                print(f"[FAIL] Test failed ERR")
                print(f"Error: {result.get('msg', 'Unknown error')}")
                
        except Exception as e:
            print(f"[ERROR] Test exception: {str(e)}")

        time.sleep(1)

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("Manual stop")
        sys.exit(0)