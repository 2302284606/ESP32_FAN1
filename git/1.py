#!/usr/bin/env python3
# -*- coding: utf-8 -*-

"""
GitHub 仓库同步工具（ESP32_FAN1 专用版）
支持：自动 Push / Pull / 状态检查 / 自动绑定远程仓库
"""

import subprocess
import os

# =========================
# 远程仓库地址（已替换）
# =========================
GIT_REPO_URL = "https://github.com/2302284606/ESP32_FAN1"
GIT_BRANCH = "main"


def run_git_command(cmd):
    try:
        result = subprocess.run(cmd, shell=True, capture_output=True, text=True, encoding='utf-8')
        stdout = result.stdout.strip() if result.stdout else ""
        stderr = result.stderr.strip() if result.stderr else ""
        return result.returncode, stdout, stderr
    except Exception as e:
        return 1, "", str(e)


def ensure_git_repo():
    """确保 git 仓库 & remote 正确"""
    if not os.path.exists(".git"):
        print("初始化 Git 仓库...")
        run_git_command("git init")

    # 检查 remote
    code, out, err = run_git_command("git remote -v")

    if GIT_REPO_URL not in out:
        print("绑定远程仓库...")
        run_git_command("git remote remove origin")
        run_git_command(f"git remote add origin {GIT_REPO_URL}")

    print("仓库已就绪")


def status():
    print("\n当前状态")
    print("=" * 50)
    code, out, err = run_git_command("git status --short")
    print(out if out else "工作区干净")


def push():
    print("\nPush 中...")

    run_git_command("git add .")
    run_git_command('git commit -m "auto sync"')

    code, out, err = run_git_command(f"git push -f origin {GIT_BRANCH}")

    if code == 0:
        print("Push 成功")
    else:
        print("Push 失败：")
        print(err)


def pull():
    print("\nPull 中...")

    code, out, err = run_git_command(f"git pull --rebase origin {GIT_BRANCH}")

    if code == 0:
        print("Pull 成功")
    else:
        print("Pull 失败：")
        print(err)


def reset_remote():
    """强制覆盖远程（清空+重置）"""
    print("\n强制同步（覆盖远程）")

    run_git_command("git add .")
    run_git_command('git commit -m "reset sync"')

    code, out, err = run_git_command(f"git push -f origin {GIT_BRANCH}")

    if code == 0:
        print("远程已强制覆盖完成")
    else:
        print("失败：")
        print(err)


def menu():
    ensure_git_repo()

    while True:
        print("\n" + "=" * 60)
        print("GitHub 同步工具 - ESP32_FAN1")
        print("=" * 60)
        print("1 Push")
        print("2 Pull")
        print("3 Status")
        print("4 强制覆盖远程")
        print("5 Exit")

        choice = input("\n选择操作: ").strip()

        if choice == "1":
            push()
        elif choice == "2":
            pull()
        elif choice == "3":
            status()
        elif choice == "4":
            reset_remote()
        elif choice == "5":
            print("已退出")
            break
        else:
            print("无效输入")


if __name__ == "__main__":
    try:
        menu()
    except KeyboardInterrupt:
        print("\n手动终止")