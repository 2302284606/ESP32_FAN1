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
    print("\n检查 Git 仓库状态...")
    print("-" * 50)
    
    if not os.path.exists(".git"):
        print("初始化 Git 仓库...")
        code, out, err = run_git_command("git init")
        if code == 0:
            print("[成功] 仓库初始化成功")
        else:
            print("[失败] 仓库初始化失败：")
            print(err)

    # 检查 remote
    code, out, err = run_git_command("git remote -v")
    print("当前远程仓库配置:")
    print(out if out else "无远程仓库配置")

    if GIT_REPO_URL not in out:
        print("\n绑定远程仓库...")
        code1, out1, err1 = run_git_command("git remote remove origin")
        code2, out2, err2 = run_git_command(f"git remote add origin {GIT_REPO_URL}")
        if code2 == 0:
            print("[成功] 远程仓库绑定成功")
        else:
            print("[失败] 远程仓库绑定失败：")
            print(err2)

    print("[成功] 仓库已就绪")


def status():
    print("\n当前状态")
    print("=" * 50)
    code, out, err = run_git_command("git status --short")
    if code == 0:
        print(out if out else "工作区干净")
        # 显示更多状态信息
        code2, out2, err2 = run_git_command("git branch")
        print("\n当前分支:")
        print(out2)
    else:
        print("[失败] 获取状态失败：")
        print(err)


def push():
    print("\nPush 中...")
    print("-" * 50)

    print("1. 添加所有文件...")
    code1, out1, err1 = run_git_command("git add .")
    if code1 == 0:
        print("[成功] 文件添加成功")
    else:
        print("[失败] 文件添加失败：")
        print(err1)

    print("\n2. 提交更改...")
    code2, out2, err2 = run_git_command('git commit -m "auto sync"')
    if code2 == 0:
        print("[成功] 提交成功")
        print(out2)
    else:
        print("[信息] 提交信息：")
        print(err2 if err2 else "无更改需要提交")

    print("\n3. 推送代码...")
    code3, out3, err3 = run_git_command(f"git push -f origin {GIT_BRANCH}")

    if code3 == 0:
        print("[成功] Push 成功")
        print(out3)
    else:
        print("[失败] Push 失败：")
        print(err3)


def pull():
    print("\nPull 中...")
    print("-" * 50)

    code, out, err = run_git_command(f"git pull --rebase origin {GIT_BRANCH}")

    if code == 0:
        print("[成功] Pull 成功")
        print(out)
    else:
        print("[失败] Pull 失败：")
        print(err)


def reset_remote():
    """强制覆盖远程（清空+重置）"""
    print("\n强制同步（覆盖远程）")
    print("-" * 50)

    print("1. 添加所有文件...")
    code1, out1, err1 = run_git_command("git add .")
    if code1 == 0:
        print("[成功] 文件添加成功")
    else:
        print("[失败] 文件添加失败：")
        print(err1)

    print("\n2. 提交更改...")
    code2, out2, err2 = run_git_command('git commit -m "reset sync"')
    if code2 == 0:
        print("[成功] 提交成功")
        print(out2)
    else:
        print("[信息] 提交信息：")
        print(err2 if err2 else "无更改需要提交")

    print("\n3. 强制推送...")
    code3, out3, err3 = run_git_command(f"git push -f origin {GIT_BRANCH}")

    if code3 == 0:
        print("[成功] 远程已强制覆盖完成")
        print(out3)
    else:
        print("[失败] 失败：")
        print(err3)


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