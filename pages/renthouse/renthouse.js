Page({
  data: {
    currentCity: '佛山',
    activeTab: '整租',
    tabs: ['整租', '合租', '公寓', '月租'],
    searchText: '',
    roomCounts: ['不限', '1居', '2居', '3居+'],
    selectedRoom: 0,
    functionList: [
      { icon: '💝', name: '省心租' },
      { icon: '💰', name: '开业特惠' },
      { icon: '🏠', name: '独栋公寓' },
      { icon: '🏘️', name: '保租房' },
      { icon: '📅', name: '月租' },
      { icon: '🗺️', name: '地图找房' }
    ],
    houseList: []
  },

  onLoad() {
    console.log('[RentHouse] onLoad 开始执行')
    setTimeout(() => {
      try {
        this.initData()
        console.log('[RentHouse] onLoad 执行完成', this.data)
      } catch (e) {
        console.error('[RentHouse] onLoad 执行失败:', e)
        wx.showToast({
          title: '页面加载失败，请重试',
          icon: 'none',
          duration: 3000
        })
      }
    }, 0)
  },

  initData() {
    console.log('[RentHouse] initData 开始执行')
    this.loadHouses()
    console.log('[RentHouse] initData 执行完成')
  },

  loadHouses() {
    const houses = [
      {
        _id: '1',
        title: '整租·恒大郦湖城3室2厅',
        specs: '107㎡ | 南 | 低楼层 | 电梯',
        price: '1200元/月',
        tags: ['可月付', '双卫', '民水民电'],
        img: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20apartment%20living%20room%20rental%20bright&image_size=landscape_4_3',
        location: '云东海街道'
      },
      {
        _id: '2',
        title: '整租·恒大郦湖城3室2厅',
        specs: '107㎡ | 南 | 低楼层 | 电梯',
        price: '1500元/月',
        tags: ['钻石好房'],
        img: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20rental%20apartment%20interior%20clean&image_size=landscape_4_3',
        location: '云东海街道'
      }
    ]
    this.setData({ houseList: houses })
  },

  goBack() {
    wx.navigateBack()
  },

  searchInput(e) {
    this.setData({ searchText: e.detail.value })
  },

  switchTab(e) {
    const tab = e.currentTarget.dataset.tab
    this.setData({ activeTab: tab })
  },

  selectRoom(e) {
    const index = e.currentTarget.dataset.index
    this.setData({ selectedRoom: index })
  },

  viewDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: '/pages/detail/detail?id=' + id })
  },

  viewAll() {
    wx.showToast({ title: '查看全部房源', icon: 'none' })
  }
})