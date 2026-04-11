Page({
  data: {
    activeTab: 'second',
    searchText: '',
    currentCity: '佛山'
  },

  onLoad() {
    // 页面加载时的初始化操作
  },

  // 城市选择
  chooseCity() {
    wx.navigateTo({
      url: '/pages/city/city'
    })
  },

  // 登录/注册
  loginRegister() {
    wx.showToast({
      title: '登录/注册',
      icon: 'none'
    })
  },

  // 搜索框输入
  searchInput(e) {
    this.setData({
      searchText: e.detail.value
    })
  },

  // 搜索按钮点击
  search() {
    wx.showToast({
      title: '搜索: ' + this.data.searchText,
      icon: 'none'
    })
  },

  // 切换标签
  switchTab(e) {
    const tab = e.currentTarget.dataset.tab
    this.setData({
      activeTab: tab
    })
    
    let tabName = ''
    switch(tab) {
      case 'second':
        tabName = '二手房'
        break
      case 'new':
        tabName = '新房'
        break
      case 'rent':
        tabName = '租房'
        break
      case 'community':
        tabName = '小区'
        break
    }
    
    wx.showToast({
      title: '切换到: ' + tabName,
      icon: 'none'
    })
  },

  // 查看更多
  viewMore() {
    wx.showToast({
      title: '查看更多二手房',
      icon: 'none'
    })
  },

  // 查看房源详情
  viewHouseDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: '/pages/detail/detail?id=' + id
    })
  }
})