import os
import json

def runTest():
    """
    测试 miniprogram/pages/ 和 pages/ 关键页面逻辑
    返回：
        {'pass': True}          测试通过
        {'pass': False, 'msg': '错误信息'} 测试失败
    """
    errors = []

    # 检查页面文件是否存在
    page_dirs = [
        ("miniprogram/pages", ["index", "add", "client", "detail", "follow", "gallery"]),
        ("pages", ["index", "add", "agent", "city", "client", "detail", "estimate", "follow"])
    ]

    file_types = [".js", ".json", ".wxml", ".wxss"]

    for base_dir, pages in page_dirs:
        for page in pages:
            for ext in file_types:
                path = rf"f:\2\{base_dir}\{page}\{page}{ext}"
                if not os.path.exists(path):
                    errors.append(f"缺少文件：{path}")

    # 检查根目录配置文件
    root_files = [
        "app.js",
        "app.json",
        "project.config.json"
    ]
    for file in root_files:
        path = rf"f:\2\{file}"
        if not os.path.exists(path):
            errors.append(f"缺少根目录文件：{path}")

    # 检查 app.json 配置是否正确
    app_json_path = r"f:\2\app.json"
    if os.path.exists(app_json_path):
        try:
            with open(app_json_path, 'r', encoding='utf-8') as f:
                app_config = json.load(f)
            
            if 'pages' not in app_config:
                errors.append("app.json 缺少 pages 配置")
            if 'window' not in app_config:
                errors.append("app.json 缺少 window 配置")
        except json.JSONDecodeError:
            errors.append("app.json 格式错误，不是有效的 JSON")

    # 检查 index 页面是否包含必要的生命周期函数
    index_js_paths = [
        r"f:\2\miniprogram\pages\index\index.js",
        r"f:\2\pages\index\index.js"
    ]
    
    required_funcs = ['onLoad', 'onShow']
    
    for path in index_js_paths:
        if os.path.exists(path):
            with open(path, 'r', encoding='utf-8') as f:
                content = f.read()
                for func in required_funcs:
                    if func not in content:
                        errors.append(f"{path} 缺少 {func} 函数")

    # 检查 detail 页面是否包含数据加载逻辑
    detail_js_paths = [
        r"f:\2\miniprogram\pages\detail\detail.js",
        r"f:\2\pages\detail\detail.js"
    ]
    
    for path in detail_js_paths:
        if os.path.exists(path):
            with open(path, 'r', encoding='utf-8') as f:
                content = f.read()
                if 'options' not in content:
                    errors.append(f"{path} 可能缺少页面参数处理逻辑")

    # 检查页面 JSON 配置是否正确
    for base_dir, pages in page_dirs:
        for page in pages:
            json_path = rf"f:\2\{base_dir}\{page}\{page}.json"
            if os.path.exists(json_path):
                try:
                    with open(json_path, 'r', encoding='utf-8') as f:
                        json.load(f)
                except json.JSONDecodeError:
                    errors.append(f"{json_path} 格式错误，不是有效的 JSON")

    if errors:
        return {'pass': False, 'msg': "; ".join(errors)}
    else:
        return {'pass': True}

if __name__ == "__main__":
    result = runTest()
    print(json.dumps(result, ensure_ascii=False))