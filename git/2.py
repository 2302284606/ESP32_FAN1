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

def show_diff():
    code, out, err = run_git_command("git diff --name-status")
    if out:
        print("\n[未提交改动文件列表]")
        print(out)
    else:
        print("\n工作区干净，无未提交改动。")

def save_to_new_branch():
    """保存改动到新分支，不破坏主分支"""
    show_diff()
    branch_name = input("\n输入新分支名 (默认 feature_auto): ").strip() or "feature_auto"
    code, out, err = run_git_command("git branch --list")
    if branch_name in out.split():
        branch_name += "_" + time.strftime("%Y%m%d%H%M%S")
        print(f"[提示] 分支已存在，自动改名为 {branch_name}")

    run_git_command(f"git checkout -b {branch_name}")
    
    run_git_command("git add .")
    run_git_command(f'git commit -m "save work to {branch_name}"')
    
    run_git_command(f"git push -u origin {branch_name}")
    print(f"\n[成功] 当前改动已保存到新分支 {branch_name}")

    choice = input("是否要合并到主分支? (y/n, 默认 n): ").strip().lower() or "n"
    if choice == "y":
        run_git_command(f"git checkout {GIT_BRANCH}")
        run_git_command(f"git pull --rebase origin {GIT_BRANCH}")
        code, out, err = run_git_command(f"git merge --no-commit {branch_name}")
        if "CONFLICT" in out + err:
            print("[冲突] 请手动解决冲突")
            run_git_command("git merge --abort")
        else:
            run_git_command(f'git commit -m "merge {branch_name} into {GIT_BRANCH}"')
            run_git_command(f"git push origin {GIT_BRANCH}")
            print(f"[成功] 分支 {branch_name} 已合并到 {GIT_BRANCH}")
    else:
        print("[提示] 分支已保留，未合并到主分支。")

def push():
    run_git_command("git add .")
    run_git_command('git commit -m "auto sync"')
    run_git_command(f"git push origin {GIT_BRANCH}")

def pull(): run_git_command(f"git pull --rebase origin {GIT_BRANCH}")

def reset_remote():
    run_git_command("git add .")
    run_git_command('git commit -m "reset sync"')
    if input("确认强制覆盖远程? (y/n): ").strip().lower() == "y":
        run_git_command(f"git push -f origin {GIT_BRANCH}")

def status():
    code, out, err = run_git_command("git status --short")
    print(out if out else "工作区干净")
    code, out, err = run_git_command("git branch")
    print("当前分支:", out)
    show_diff()

def menu():
    ensure_git_repo()
    while True:
        print("\n" + "="*50)
        print("GitHub 顶尖程序员同步工具 - ESP32_FAN1")
        print("="*50)
        print("1 Push")
        print("2 Pull")
        print("3 Status")
        print("4 强制覆盖远程")
        print("5 保存到新分支（可选合并）")
        print("6 Exit")
        choice = input("\n选择操作: ").strip()
        if choice == "1": push()
        elif choice == "2": pull()
        elif choice == "3": status()
        elif choice == "4": reset_remote()
        elif choice == "5": save_to_new_branch()
        elif choice == "6": break
        else: print("无效输入")

if __name__ == "__main__":
    try: menu()
    except KeyboardInterrupt: print("\n手动终止")