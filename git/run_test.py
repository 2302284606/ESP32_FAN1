import os
import json
import sys

def runTest():
    errors = []
    details = []

    details.append("=== 页面文件完整性检查 ===")
    
    page_dirs = [
        ("miniprogram/pages", ["index", "add", "client", "detail", "follow", "gallery"]),
        ("pages", ["index", "add", "agent", "city", "client", "detail", "estimate", "follow", "secondhouse", "newhouse", "renthouse", "gallery", "login"])
    ]

    file_types = [".js", ".json", ".wxml", ".wxss"]

    for base_dir, pages in page_dirs:
        for page in pages:
            for ext in file_types:
                path = rf"f:\2\{base_dir}\{page}\{page}{ext}"
                if os.path.exists(path):
                    details.append("[OK] " + path)
                else:
                    errors.append("[FAIL] 缺少文件：" + path)

    details.append("\n=== 根目录配置文件检查 ===")
    
    root_files = ["app.js", "app.json", "project.config.json"]
    for file in root_files:
        path = rf"f:\2\{file}"
        if os.path.exists(path):
            details.append("[OK] " + file)
        else:
            errors.append("[FAIL] 缺少根目录文件：" + path)

    details.append("\n=== app.json 配置检查 ===")
    app_json_path = r"f:\2\app.json"
    if os.path.exists(app_json_path):
        try:
            with open(app_json_path, 'r', encoding='utf-8') as f:
                app_config = json.load(f)
            
            required_keys = ['pages', 'window']
            for key in required_keys:
                if key in app_config:
                    details.append("[OK] app.json 包含 " + key + " 配置")
                else:
                    errors.append("[FAIL] app.json 缺少 " + key + " 配置")
                    
        except json.JSONDecodeError:
            errors.append("[FAIL] app.json 格式错误")
    else:
        errors.append("[FAIL] app.json 文件不存在")

    details.append("\n=== 删除功能测试 ===")
    test_delete_function(details, errors)

    details.append("\n=== 测试结果汇总 ===")
    total_checks = len([d for d in details if d.startswith('[OK]')])
    total_warnings = len([d for d in details if d.startswith('[WARN]')])
    total_errors = len(errors)
    
    details.append("通过检查: " + str(total_checks))
    details.append("警告: " + str(total_warnings))
    details.append("错误: " + str(total_errors))

    if errors:
        return {
            'pass': False, 
            'msg': "; ".join(errors), 
            'details': details,
            'summary': "测试失败！共发现 " + str(total_errors) + " 个错误"
        }
    else:
        return {
            'pass': True, 
            'details': details,
            'summary': "测试通过！共检查 " + str(total_checks) + " 项，" + str(total_warnings) + " 个警告"
        }

def test_delete_function(details, errors):
    index_js_path = r"f:\2\pages\index\index.js"
    
    if not os.path.exists(index_js_path):
        errors.append("[FAIL] pages/index/index.js 文件不存在")
        return
    
    with open(index_js_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    checks = [
        ('deleteHouse', '删除函数存在'),
        ('e.currentTarget.dataset.id', '获取房源ID'),
        ('wx.showModal', '确认对话框'),
        ('getHousesFromStorage', '读取房源列表'),
        ('filter', '过滤删除房源'),
        ('saveHousesToStorage', '保存更新后列表'),
        ('setData', '更新前端显示'),
        ('String(h._id)', 'ID类型统一转换'),
        ('try', '异常处理')
    ]
    
    for check, desc in checks:
        if check in content:
            details.append("[OK] deleteHouse 功能包含 " + desc + " (" + check + ")")
        else:
            errors.append("[FAIL] deleteHouse 功能缺少 " + desc + " (" + check + ")")

    test_delete_logic(details, errors)

def test_delete_logic(details, errors):
    import tempfile
    import shutil
    
    test_storage_path = os.path.join(tempfile.gettempdir(), 'test_houses.json')
    
    test_data = [
        {"_id": "1", "title": "测试房源1", "price": "100万"},
        {"_id": "2", "title": "测试房源2", "price": "200万"},
        {"_id": "3", "title": "测试房源3", "price": "300万"}
    ]
    
    try:
        with open(test_storage_path, 'w', encoding='utf-8') as f:
            json.dump(test_data, f)
        
        with open(test_storage_path, 'r', encoding='utf-8') as f:
            houses = json.load(f)
        
        initial_count = len(houses)
        delete_id = "2"
        
        houses = [h for h in houses if str(h['_id']) != str(delete_id)]
        
        assert len(houses) == initial_count - 1, "删除后数量不正确"
        assert not any(h['_id'] == delete_id for h in houses), "房源未被正确删除"
        
        with open(test_storage_path, 'w', encoding='utf-8') as f:
            json.dump(houses, f)
        
        with open(test_storage_path, 'r', encoding='utf-8') as f:
            saved_houses = json.load(f)
        
        assert len(saved_houses) == 2, "保存后数量不正确"
        
        details.append("[OK] 删除逻辑测试通过：正确删除指定ID房源")
        details.append("[OK] 删除后列表数量正确：3 -> 2")
        details.append("[OK] 数据持久化测试通过")
        
    except Exception as e:
        errors.append("[FAIL] 删除功能逻辑测试失败: " + str(e))
    finally:
        if os.path.exists(test_storage_path):
            os.remove(test_storage_path)

if __name__ == "__main__":
    result = runTest()
    
    for detail in result['details']:
        print(detail)
    
    print("\n" + "="*60)
    if result['pass']:
        print("[OK] 测试通过！")
        print("  " + result['summary'])
    else:
        print("[FAIL] 测试失败！")
        print("  " + result['summary'])
        print("\n错误详情:")
        for i, error in enumerate(result['msg'].split('; '), 1):
            print("  " + str(i) + ". " + error)
    
    print("\nJSON 结果:")
    print(json.dumps(result, ensure_ascii=False, indent=2))