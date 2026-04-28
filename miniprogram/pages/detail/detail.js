Page({
  data: { house: {} },

  onLoad(options) {
    const id = options.id
    this.loadHouseDetail(id)
  },

  loadHouseDetail(id) {
    const houses = this.getHousesFromStorage()
    let house = houses.find(h => h._id === id)
    
    if (!house) {
      house = this.getMockHouse(id)
    }

    if (!house.agent) {
      house.agent = {
        name: '张经理',
        phone: '13800138000',
        avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20real%20estate%20agent%20portrait&image_size=square'
      }
    }

    if (!house.type) {
      house.type = '普通住宅'
    }

    if (!house.images || house.images.length === 0) {
      house.images = ['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20house%20exterior%20real%20estate&image_size=square']
    }

    if (!house.area) {
      house.area = ''
    }

    this.setData({ house: house })
  },

  getHousesFromStorage() {
    try {
      const data = wx.getStorageSync('houses')
      return data ? JSON.parse(data) : []
    } catch (e) {
      return []
    }
  },

  getMockHouse(id) {
    const houses = [
      {
        id: '0',
        _id: '0',
        title: '日式风格别墅，带花园',
        price: '880万',
        desc: '豪华日式风格别墅，带私人花园和泳池，环境优美，交通便利。',
        images: ['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20japanese%20villa%20garden&image_size=square'],
        area: '89㎡',
        layout: '2室1厅1卫',
        floor: '中层/共18层',
        direction: '南北通透',
        decoration: '精装修',
        type: '普通住宅',
        community: '阳光花园',
        address: '佛山市禅城区季华五路',
        agent: {
          name: '张经理',
          phone: '13800138000',
          avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20real%20estate%20agent%20portrait&image_size=square'
        }
      }
    ]
    return houses.find(h => h.id === id) || houses[0]
  },

  onShareAppMessage() {
    return {
      title: this.data.house.title,
      path: '/pages/detail/detail?id=' + this.data.house.id
    }
  },

  callAgent() {
    wx.makePhoneCall({
      phoneNumber: this.data.house.agent.phone
    })
  },

  editHouse() {
    wx.navigateTo({
      url: '/pages/add/add?id=' + this.data.house._id
    })
  }
})