import os
import json

def simulate_delete_house(test_storage, is_logged_in, delete_id):
    """模拟删除房源函数"""
    def getHousesFromStorage():
        try:
            data = test_storage.get('houses', '[]')
            return json.loads(data) if data else []
        except Exception:
            return []
    
    def saveHousesToStorage(houses):
        test_storage['houses'] = json.dumps(houses)
    
    if not is_logged_in:
        return {'success': False, 'msg': '请先登录'}
    
    if not delete_id or delete_id == 'undefined' or delete_id == 'null':
        return {'success': False, 'msg': '房源ID无效'}
    
    try:
        houses = getHousesFromStorage()
        
        if not isinstance(houses, list):
            houses = []
        
        initial_length = len(houses)
        
        houses = houses.filter(lambda h: str(h and h['_id']) != str(delete_id)) if hasattr(houses, 'filter') else \
                 [h for h in houses if str(h and h['_id']) != str(delete_id)]
        
        if len(houses) == initial_length:
            return {'success': False, 'msg': '未找到该房源'}
        
        saveHousesToStorage(houses)
        
        return {'success': True, 'msg': '删除成功', 'count': len(houses)}
    except Exception as e:
        return {'success': False, 'msg': '删除失败: ' + str(e)}

def test_delete_function():
    print("=== 房源删除功能测试 ===")
    
    test_storage = {}
    
    def init_data():
        initial_data = [
            {"_id": "0", "title": "房源1", "price": "100万"},
            {"_id": "1", "title": "房源2", "price": "200万"},
            {"_id": "2", "title": "房源3", "price": "300万"}
        ]
        test_storage['houses'] = json.dumps(initial_data)
        return initial_data
    
    print("\n测试1: 未登录状态删除")
    init_data()
    result = simulate_delete_house(test_storage, False, "1")
    if not result['success'] and result['msg'] == '请先登录':
        print("[OK] 未登录状态正确阻止删除")
    else:
        print("[FAIL] 未登录状态未正确阻止删除")
    
    print("\n测试2: 空ID处理")
    init_data()
    result = simulate_delete_house(test_storage, True, "")
    if not result['success'] and result['msg'] == '房源ID无效':
        print("[OK] 空ID正确阻止删除")
    else:
        print("[FAIL] 空ID未正确阻止删除")
    
    print("\n测试3: undefined ID处理")
    init_data()
    result = simulate_delete_house(test_storage, True, "undefined")
    if not result['success'] and result['msg'] == '房源ID无效':
        print("[OK] undefined ID正确阻止删除")
    else:
        print("[FAIL] undefined ID未正确阻止删除")
    
    print("\n测试4: 删除存在的房源")
    init_data()
    result = simulate_delete_house(test_storage, True, "1")
    if result['success'] and result['count'] == 2:
        print("[OK] 删除存在的房源成功")
    else:
        print("[FAIL] 删除存在的房源失败:", result['msg'])
    
    print("\n测试5: 删除不存在的房源")
    init_data()
    result = simulate_delete_house(test_storage, True, "999")
    if not result['success'] and result['msg'] == '未找到该房源':
        print("[OK] 删除不存在的房源正确提示")
    else:
        print("[FAIL] 删除不存在的房源处理错误")
    
    print("\n测试6: 数据持久化验证")
    init_data()
    result = simulate_delete_house(test_storage, True, "0")
    if result['success']:
        stored_data = json.loads(test_storage.get('houses', '[]'))
        if len(stored_data) == 2:
            print("[OK] 数据持久化成功")
        else:
            print("[FAIL] 数据持久化失败")
    
    print("\n测试7: ID类型不匹配处理")
    test_storage['houses'] = json.dumps([
        {"_id": 0, "title": "数字ID"},
        {"_id": "0", "title": "字符串ID"}
    ])
    result = simulate_delete_house(test_storage, True, "0")
    stored_data = json.loads(test_storage.get('houses', '[]'))
    if len(stored_data) == 0:
        print("[OK] ID类型不匹配问题已修复")
    else:
        print("[FAIL] ID类型不匹配问题仍存在")
    
    print("\n测试8: 空列表处理")
    test_storage['houses'] = json.dumps([])
    result = simulate_delete_house(test_storage, True, "1")
    if not result['success'] and result['msg'] == '未找到该房源':
        print("[OK] 空列表正确处理")
    else:
        print("[FAIL] 空列表处理错误")
    
    print("\n测试9: 异常数据处理")
    test_storage['houses'] = "invalid json"
    result = simulate_delete_house(test_storage, True, "1")
    if not result['success'] and (result['msg'] == '未找到该房源' or '失败' in result['msg']):
        print("[OK] 异常数据正确处理（视为空列表）")
    else:
        print("[FAIL] 异常数据处理错误")
    
    print("\n=== 测试完成 ===")

if __name__ == "__main__":
    test_delete_function()