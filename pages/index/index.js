Page({
  data: {
    activeTab: 0,
    searchText: '',
    currentCity: '佛山',
    houses: [],
    isLoggedIn: false,
    userInfo: {},
    functionList: [
      { icon: '🏠', name: '二手房', bgColor: '#4CAF50', url: '/pages/secondhouse/secondhouse' },
      { icon: '🏢', name: '新房', bgColor: '#FF9800', url: '/pages/newhouse/newhouse' },
      { icon: '🏠', name: '租房', bgColor: '#2196F3', url: '/pages/renthouse/renthouse' },
      { icon: '🛠️', name: '装修', bgColor: '#9C27B0', url: '/pages/detail/detail' },
      { icon: '🏬', name: '商铺办公', bgColor: '#F44336', url: '/pages/detail/detail' }
    ],
    subFunctionList: [
      { icon: '💰', name: '卖房', url: '/pages/add/add' },
      { icon: '✓', name: '查成交', url: '/pages/detail/detail' },
      { icon: '📊', name: '装修报价', url: '/pages/detail/detail' },
      { icon: '📋', name: '买卖流程', url: '/pages/detail/detail' },
      { icon: '🧮', name: '房贷计算', url: '/pages/estimate/estimate' },
      { icon: '📐', name: '装修案例', url: '/pages/detail/detail' },
      { icon: '💡', name: '装修知识', url: '/pages/detail/detail' },
      { icon: '📈', name: '去估价', url: '/pages/estimate/estimate' },
      { icon: '🏗️', name: '土拍信息', url: '/pages/detail/detail' },
      { icon: '🔍', name: '找房榜', url: '/pages/detail/detail' }
    ],
    bottomTabList: [
      { icon: "⌂", name: "首页", url: '/pages/index/index' },
      { icon: "🪐", name: "看看", url: '/pages/detail/detail' },
      { icon: "▣", name: "我家", url: '/pages/client/client' },
      { icon: "💬", name: "消息", url: '/pages/follow/follow' },
      { icon: "😊", name: "个人中心", url: '/pages/agent/agent' }
    ]
  },

  onLoad() {
    setTimeout(() => {
      this.initData()
    }, 0)
  },

  onShow() {
    setTimeout(() => {
      this.checkLoginStatus()
      this.getHouses()
    }, 0)
  },

  initData() {
    this.checkLoginStatus()
    this.getHouses()
  },

  checkLoginStatus() {
    const userInfo = wx.getStorageSync('userInfo')
    if (userInfo && userInfo.phone) {
      this.setData({ isLoggedIn: true, userInfo })
    } else {
      this.setData({ isLoggedIn: false, userInfo: {} })
    }
  },

  getHousesFromStorage() {
    try {
      const data = wx.getStorageSync('houses')
      return data ? JSON.parse(data) : []
    } catch (e) {
      return []
    }
  },

  saveHousesToStorage(houses) {
    wx.setStorageSync('houses', JSON.stringify(houses))
  },

  getHouses() {
    let houses = this.getHousesFromStorage()
    
    if (houses.length === 0) {
      houses = [
        {
          _id: '0',
          title: '日式风格别墅，带花园',
          price: '880万',
          img: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20japanese%20style%20villa%20with%20garden%20luxury%20exterior&image_size=square',
          createTime: '2024-04-28 10:30'
        },
        {
          _id: '1',
          title: '全新楼盘，南北通透',
          price: '280万',
          img: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=new%20modern%20apartment%20building%20clean%20architecture&image_size=square',
          createTime: '2024-04-28 09:15'
        },
        {
          _id: '2',
          title: '精装一室，交通便利',
          price: '2500元/月',
          img: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20rental%20apartment%20interior%20bright%20clean&image_size=square',
          createTime: '2024-04-27 16:45'
        },
        {
          _id: '3',
          title: '阳光花园，配套完善',
          price: '均价: 25000元/㎡',
          img: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20residential%20community%20with%20green%20areas%20clean&image_size=square',
          createTime: '2024-04-27 14:20'
        }
      ]
      this.saveHousesToStorage(houses)
    }

    this.setData({
      houses: houses
    })
  },

  deleteHouse(e) {
    const dataset = e.currentTarget?.dataset || {}
    const id = String(dataset.id ?? '')
    
    console.log('deleteHouse called, id:', id)
    
    const userInfo = wx.getStorageSync('userInfo')
    if (!userInfo || !userInfo.phone) {
      console.log('未登录，阻止删除')
      wx.showToast({ title: '请先登录', icon: 'none' })
      return
    }
    
    const normalizedId = String(id).trim()
    
    console.log('normalizedId:', normalizedId)
    
    if (!normalizedId || normalizedId === 'undefined' || normalizedId === 'null') {
      console.log('ID无效')
      wx.showToast({ title: '房源ID无效', icon: 'none' })
      return
    }

    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个房源吗？',
      confirmColor: '#F44336',
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '删除中...' })
          
          this.performDelete(normalizedId)
        }
      },
      fail: () => {
        wx.showToast({ title: '操作取消', icon: 'none' })
      }
    })
  },

  async performDelete(normalizedId) {
    try {
      let houses = this.getHousesFromStorage()
      
      if (!Array.isArray(houses)) {
        houses = []
      }
      
      const initialLength = houses.length
      console.log('删除前房源数量:', initialLength)
      console.log('要删除的ID:', normalizedId)
      
      const filteredHouses = houses.filter((h) => {
        if (!h || h._id === undefined || h._id === null) {
          return true
        }
        const houseId = String(h._id).trim()
        return houseId !== normalizedId
      })
      
      console.log('删除后房源数量:', filteredHouses.length)
      
      if (filteredHouses.length === initialLength) {
        wx.hideLoading()
        wx.showToast({ title: '未找到该房源', icon: 'none' })
        return
      }
      
      this.saveHousesToStorage(filteredHouses)
      
      this.setData({ houses: filteredHouses }, () => {
        wx.hideLoading()
        wx.showToast({ title: '删除成功', icon: 'success' })
        console.log('列表已更新')
      })
    } catch (error) {
      wx.hideLoading()
      console.error('删除房源失败:', error)
      wx.showToast({ title: '删除失败，请重试', icon: 'none' })
    }
  },

  chooseCity() {
    wx.navigateTo({
      url: '/pages/city/city'
    })
  },

  searchInput(e) {
    this.setData({
      searchText: e.detail.value
    })
  },

  search() {
    wx.showToast({
      title: '搜索: ' + this.data.searchText,
      icon: 'none'
    })
  },

  goFunction(e) {
    const index = e.currentTarget.dataset.index
    const item = this.data.functionList[index]
    wx.navigateTo({
      url: item.url
    })
  },

  goSubFunction(e) {
    const index = e.currentTarget.dataset.index
    const item = this.data.subFunctionList[index]
    wx.navigateTo({
      url: item.url
    })
  },

  goEstimate() {
    wx.navigateTo({
      url: '/pages/estimate/estimate'
    })
  },

  goDesign() {
    wx.showToast({
      title: '装修设计功能',
      icon: 'none'
    })
  },

  viewMore() {
    wx.showToast({
      title: '查看更多二手房',
      icon: 'none'
    })
  },

  viewHouseDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: '/pages/detail/detail?id=' + id
    })
  },

  goAdd() {
    wx.navigateTo({
      url: '/pages/add/add'
    })
  },

  switchBottomTab(e) {
    const index = e.currentTarget.dataset.index
    const item = this.data.bottomTabList[index]
    this.setData({
      activeTab: index
    })
    if (index !== 0) {
      wx.navigateTo({
        url: item.url
      })
    }
  }
})