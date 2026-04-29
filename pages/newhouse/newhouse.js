Page({
  data: {
    currentCity: '佛山',
    searchText: '',
    stats: [
      { num: '314', label: '在售楼盘' },
      { num: '7', label: '最新取证' },
      { num: '1', label: '本月开盘' },
      { num: '68', label: '特价楼盘' },
      { num: '1', label: '新上盘' }
    ],
    hotList: [
      { rank: 1, name: '泷景花园', district: '禅城·澜石', price: '15500元/平', img: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20luxury%20residential%20building%20night%20view&image_size=square' },
      { rank: 2, name: '中国铁建·越秀·公馆', district: '顺德·北滘', price: '9000元/平', img: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20apartment%20building%20architectural%20design&image_size=square' },
      { rank: 3, name: '东建·明德城', district: '禅城·祖庙', price: '19500元/平', img: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=contemporary%20high%20rise%20residential%20tower&image_size=square' }
    ],
    filterTags: [
      { name: '区域', active: false },
      { name: '价格', active: false },
      { name: '户型', active: false },
      { name: '筛选', active: false },
      { name: '排序', active: false }
    ],
    houseList: []
  },

  onLoad() {
    console.log('[NewHouse] onLoad 开始执行')
    setTimeout(() => {
      try {
        this.initData()
        console.log('[NewHouse] onLoad 执行完成', this.data)
      } catch (e) {
        console.error('[NewHouse] onLoad 执行失败:', e)
        wx.showToast({
          title: '页面加载失败，请重试',
          icon: 'none',
          duration: 3000
        })
      }
    }, 0)
  },

  initData() {
    console.log('[NewHouse] initData 开始执行')
    this.loadHouses()
    console.log('[NewHouse] initData 执行完成')
  },

  loadHouses() {
    const houses = [
      {
        _id: '1',
        title: '绿城锦海棠',
        district: '禅城·同济',
        tags: ['在售'],
        specs: '建面111-171㎡4居',
        price: '24000元/平',
        img: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=luxury%20residential%20building%20modern%20architecture&image_size=landscape_4_3',
        labels: ['近7日无新增1套成交房源', '2套特价房,最高可优惠23.3万']
      },
      {
        _id: '2',
        title: '鸿业季华天地',
        district: '禅城·湖景',
        tags: ['在售'],
        specs: '建面88-95㎡1,2,3,4居',
        price: '7500元/平',
        img: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20commercial%20residential%20mixed%20building&image_size=landscape_4_3',
        labels: ['近3日有39人咨询该楼盘', '3套特价房,最高可优惠1.1万']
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

  viewHotDetail(e) {
    const index = e.currentTarget.dataset.index
    const item = this.data.hotList[index]
    wx.showToast({ title: '查看: ' + item.name, icon: 'none' })
  },

  viewDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: '/pages/detail/detail?id=' + id })
  },

  viewAllHot() {
    wx.showToast({ title: '查看全部热销榜单', icon: 'none' })
  }
})