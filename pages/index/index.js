Page({
  data: {
    activeTab: 'second',
    searchText: '',
    currentCity: '佛山',
    mediaList: [],
    houses: []
  },

  onLoad() {
    this.getHouses()
  },

  onShow() {
    this.getHouses()
  },

  // 获取房源列表
  getHouses() {
    const db = wx.cloud.database()

    db.collection('houses')
      .orderBy('createTime', 'desc')
      .get()
      .then(res => {
        this.setData({
          houses: res.data
        })
      })
      .catch(err => {
        console.error(err)
      })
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

  // 经纪人管理
  goAgent() {
    wx.navigateTo({
      url: '/pages/agent/agent'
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
  },

  // 选择媒体
  chooseMedia() {
    wx.chooseMedia({
      count: 9,
      mediaType: ['image', 'video'],
      sourceType: ['album', 'camera'],
      maxDuration: 30,
      camera: 'back',
      success: (res) => {
        this.setData({
          mediaList: [...this.data.mediaList, ...res.tempFiles]
        })
      },
      fail: (err) => {
        console.log('选择媒体失败:', err)
      }
    })
  },

  // 删除媒体
  deleteMedia(e) {
    const index = e.currentTarget.dataset.index
    const newMediaList = this.data.mediaList.filter((item, i) => i !== index)
    this.setData({
      mediaList: newMediaList
    })
  },

  // 发布房源
  goAdd() {
    wx.navigateTo({
      url: '/pages/add/add'
    })
  },

  // 页面显示时刷新房源列表
  onShow() {
    // 这里可以添加获取最新房源列表的逻辑
    // 例如从云数据库获取数据
  }
})