Page({
  data: {
    activeTab: 0,
    searchText: '',
    currentCity: '佛山',
    houses: [],
    functionList: [
      { icon: '🏠', name: '二手房', bgColor: '#4CAF50', url: '/pages/detail/detail' },
      { icon: '🏢', name: '新房', bgColor: '#FF9800', url: '/pages/detail/detail' },
      { icon: '🏠', name: '租房', bgColor: '#2196F3', url: '/pages/detail/detail' },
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
    this.getHouses()
  },

  onShow() {
    this.getHouses()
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
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个房源吗？',
      success: (res) => {
        if (res.confirm) {
          let houses = this.getHousesFromStorage()
          houses = houses.filter(h => h._id !== id)
          this.saveHousesToStorage(houses)
          this.setData({ houses })
          wx.showToast({ title: '删除成功', icon: 'success' })
        }
      }
    })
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