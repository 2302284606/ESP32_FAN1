Page({
  data: {
    currentCity: '佛山',
    searchText: '',
    filterTags: [
      { name: '区域', active: false },
      { name: '价格', active: false },
      { name: '房型', active: false },
      { name: '更多', active: false },
      { name: '排序', active: false }
    ],
    houseList: []
  },

  onLoad() {
    console.log('[SecondHouse] onLoad 开始执行')
    setTimeout(() => {
      try {
        this.initData()
        console.log('[SecondHouse] onLoad 执行完成', this.data)
      } catch (e) {
        console.error('[SecondHouse] onLoad 执行失败:', e)
        wx.showToast({
          title: '页面加载失败，请重试',
          icon: 'none',
          duration: 3000
        })
      }
    }, 0)
  },

  initData() {
    console.log('[SecondHouse] initData 开始执行')
    this.loadHouses()
    console.log('[SecondHouse] initData 执行完成')
  },

  loadHouses() {
    const houses = [
      {
        _id: '1',
        title: '桂园苑小区 加装电梯专梯专户大三房',
        location: '禅城·南桂西·桂园小区',
        tags: ['必看好房', '近地铁'],
        price: '122万',
        unitPrice: '8,906元/平',
        img: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20apartment%20living%20room%20interior%20chinese%20style&image_size=landscape_4_3',
        specs: '4室2厅137㎡'
      },
      {
        _id: '2',
        title: '常乐府南北对流 视野开阔看房方便',
        location: '三水·北江新区·常乐府',
        tags: ['必看好房', '满五', '优质户型'],
        price: '65万',
        unitPrice: '6,493元/平',
        img: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=empty%20modern%20apartment%20bright%20spacious&image_size=landscape_4_3',
        specs: '3室2厅101.6㎡'
      },
      {
        _id: '3',
        title: '此房满五唯一南北对流中高层望花园',
        location: '禅城·张槎·罗马新都三期',
        tags: ['必看好房', '满二', '小高层'],
        price: '115万',
        unitPrice: '12,612元/平',
        img: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=luxury%20living%20room%20with%20fish%20tank%20modern&image_size=landscape_4_3',
        specs: '3室2厅91.19㎡'
      },
      {
        _id: '4',
        title: '常乐府全新未住南向视野好方便看房',
        location: '三水·北江新区·常乐府',
        tags: ['必看好房', '客厅朝南'],
        price: '55万',
        unitPrice: '6,143元/平',
        img: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20empty%20room%20white%20clean%20bright&image_size=landscape_4_3',
        specs: '3室1厅89.54㎡'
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

  search() {
    wx.showToast({ title: '搜索: ' + this.data.searchText, icon: 'none' })
  },

  toggleFilter(e) {
    const index = e.currentTarget.dataset.index
    const tags = this.data.filterTags
    tags[index].active = !tags[index].active
    this.setData({ filterTags: tags })
  },

  viewDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: '/pages/detail/detail?id=' + id })
  }
})