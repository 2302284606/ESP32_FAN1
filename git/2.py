#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import subprocess, os, time

GIT_REPO_URL = "https://github.com/2302284606/ESP32_FAN1"
GIT_BRANCH = "main"

def run_git_command(cmd):
    try:
        result = subprocess.run(cmd, shell=True, capture_output=True, text=True, encoding='utf-8')
        return result.returncode, result.stdout.strip(), result.stderr.strip()
    except Exception as e:
        return 1, "", str(e)

def ensure_git_repo():
    if not os.path.exists(".git"): run_git_command("git init")
    code, out, err = run_git_command("git remote -v")
    if GIT_REPO_URL not in out:
        run_git_command("git remote remove origin")
        run_git_command(f"git remote add origin {GIT_REPO_URL}")

def check_clean_workdir():
    code, out, err = run_git_command("git status --porcelain")
    if out:
        print("[警告] 当前有未提交改动，请先处理：\n", out)
        return False
    return True

def create_branch_and_merge():
    if not check_clean_workdir(): return
    branch_name = input("输入新分支名 (默认 feature_auto): ").strip() or "feature_auto"
    code, out, err = run_git_command("git branch --list")
    if branch_name in out.split(): branch_name += "_" + time.strftime("%Y%m%d%H%M%S")
    code, out, err = run_git_command(f"git checkout -b {branch_name}")
    if code != 0: print(f"[失败] 创建分支失败：{err}"); return
    run_git_command("git add .")
    run_git_command(f'git commit -m "auto commit on {branch_name}"')
    run_git_command(f"git push -u origin {branch_name}")
    choice = input(f"是否将 {branch_name} 合并到 {GIT_BRANCH}? (y/n): ").strip().lower()
    if choice != "y": print("已保留分支，未合并"); return
    run_git_command(f"git fetch origin {GIT_BRANCH}")
    run_git_command(f"git checkout {GIT_BRANCH}")
    run_git_command(f"git rebase origin/{GIT_BRANCH}")
    code, out, err = run_git_command(f"git merge --no-commit {branch_name}")
    if "CONFLICT" in out + err: print("[冲突] 请手动解决冲突"); run_git_command("git merge --abort"); return
    run_git_command(f'git commit -m "merge {branch_name} into {GIT_BRANCH}"')
    run_git_command(f"git push origin {GIT_BRANCH}")
    print(f"[成功] 分支 {branch_name} 已合并并推送到 {GIT_BRANCH}")

def push():
    if not check_clean_workdir(): return
    run_git_command("git add .")
    run_git_command('git commit -m "auto sync"')
    run_git_command(f"git push origin {GIT_BRANCH}")

def pull(): run_git_command(f"git pull --rebase origin {GIT_BRANCH}")

def reset_remote():
    if not check_clean_workdir(): return
    run_git_command("git add .")
    run_git_command('git commit -m "reset sync"')
    if input("确认强制覆盖远程? (y/n): ").strip().lower() == "y":
        run_git_command(f"git push -f origin {GIT_BRANCH}")

def status():
    code, out, err = run_git_command("git status --short")
    print(out if out else "工作区干净")
    code, out, err = run_git_command("git branch")
    print("当前分支:", out)

def menu():
    ensure_git_repo()
    while True:
        print("\n" + "="*50)
        print("GitHub 同步工具 - ESP32_FAN1")
        print("="*50)
        print("1 Push")
        print("2 Pull")
        print("3 Status")
        print("4 强制覆盖远程")
        print("5 创建分支并可合并")
        print("6 Exit")
        choice = input("\n选择操作: ").strip()
        if choice == "1": push()
        elif choice == "2": pull()
        elif choice == "3": status()
        elif choice == "4": reset_remote()
        elif choice == "5": create_branch_and_merge()
        elif choice == "6": break
        else: print("无效输入")

if __name__ == "__main__":
    try: menu()
    except KeyboardInterrupt: print("\n手动终止")