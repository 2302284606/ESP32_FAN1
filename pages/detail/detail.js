Page({
  data: {
    house: {}
  },

  onLoad(options) {
    console.log('[Detail] onLoad 开始执行', options)
    try {
      this.id = options.id || ''
      this.loadHouseDetail(this.id)
      console.log('[Detail] onLoad 执行完成', this.data)
    } catch (e) {
      console.error('[Detail] onLoad 执行失败:', e)
      wx.showToast({
        title: '页面加载失败，请重试',
        icon: 'none',
        duration: 3000
      })
    }
  },

  onShow() {
    console.log('[Detail] onShow 开始执行')
    try {
      if (this.id) {
        this.loadHouseDetail(this.id)
      }
      console.log('[Detail] onShow 执行完成')
    } catch (e) {
      console.error('[Detail] onShow 执行失败:', e)
    }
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
      house.images = []
      house.hasNoImages = true
    } else {
      house.hasNoImages = false
    }

    if (!house.area) {
      house.area = ''
    }

    this.setData({
      house: house
    })
  },

  onImageError(e) {
    const index = e.currentTarget.dataset.index
    const house = { ...this.data.house }
    if (house.images && house.images[index]) {
      house.images[index] = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=image%20not%20available%20placeholder&image_size=square'
      this.setData({ house })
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

  getMockHouse(id) {
    const houses = [
      {
        id: '0',
        _id: '0',
        title: '日式风格别墅，带花园',
        price: '880万',
        desc: '豪华日式风格别墅，带私人花园和泳池，环境优美，交通便利。',
        images: [
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20japanese%20style%20villa%20with%20garden%20and%20pool%20luxury&image_size=square',
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20japanese%20style%20villa%20interior%20design%20bright%20spacious%20clean&image_size=square',
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20japanese%20style%20garden%20with%20stone%20and%20water%20feature&image_size=square'
        ],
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
      },
      {
        id: '1',
        _id: '1',
        title: '全新楼盘，南北通透',
        price: '280万',
        desc: '新开盘小区，环境优美，配套完善，户型方正，采光充足。',
        images: [
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=new%20modern%20apartment%20building%20construction%20clean%20architecture&image_size=square',
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20living%20room%20interior%20design%20bright%20spacious%20clean&image_size=square',
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20bedroom%20interior%20design%20bright%20clean&image_size=square'
        ],
        area: '105㎡',
        layout: '3室2厅2卫',
        floor: '高层/共25层',
        direction: '南北通透',
        decoration: '精装修',
        type: '普通住宅',
        community: '幸福家园',
        address: '佛山市顺德区大良街道',
        agent: {
          name: '李经理',
          phone: '13900139000',
          avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20real%20estate%20agent%20portrait%20female&image_size=square'
        }
      },
      {
        id: '2',
        _id: '2',
        title: '精装一室，交通便利',
        price: '2500元/月',
        desc: '位于地铁口附近，交通便利，配套齐全，拎包入住。',
        images: [
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20rental%20apartment%20interior%20bright%20clean&image_size=square',
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20studio%20apartment%20interior%20design%20bright%20clean&image_size=square',
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20bathroom%20interior%20design%20bright%20clean&image_size=square'
        ],
        area: '45㎡',
        layout: '1室1厅1卫',
        floor: '中层/共12层',
        direction: '朝南',
        decoration: '精装修',
        type: '公寓',
        community: '城市公寓',
        address: '佛山市南海区桂城街道',
        agent: {
          name: '王经理',
          phone: '13700137000',
          avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20real%20estate%20agent%20portrait%20young&image_size=square'
        }
      },
      {
        id: '3',
        _id: '3',
        title: '阳光花园，配套完善',
        price: '均价: 25000元/㎡',
        desc: '成熟小区，环境优美，配套完善，交通便利，适合居住。',
        images: [
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20residential%20community%20with%20green%20areas%20clean&image_size=square',
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20community%20amenities%20swimming%20pool%20garden&image_size=square',
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20apartment%20interior%20living%20room%20bright%20clean&image_size=square'
        ],
        area: '95㎡',
        layout: '3室2厅1卫',
        floor: '低层/共18层',
        direction: '南北通透',
        decoration: '精装修',
        type: '普通住宅',
        community: '阳光花园',
        address: '佛山市禅城区祖庙街道',
        agent: {
          name: '刘经理',
          phone: '13600136000',
          avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20real%20estate%20agent%20portrait%20middle%20aged&image_size=square'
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
  },

  editAgent(e) {
    console.log('[Detail] editAgent 开始执行')
    try {
      const house = this.data.house || {}
      const agent = house.agent || { name: '', phone: '' }
      const agentId = e.currentTarget.dataset.id || agent._id || house._id || ''
      const houseId = house._id || ''

      if (!houseId) {
        wx.showToast({ title: '房源ID无效', icon: 'none' })
        return
      }

      if (!agentId) {
        wx.showToast({ title: '经纪人ID无效', icon: 'none' })
        return
      }

      console.log('[Detail] 跳转到经纪人编辑页面', { agentId, houseId })
      wx.navigateTo({
        url: `/pages/agent/edit?agentId=${agentId}&houseId=${houseId}`
      })
    } catch (e) {
      console.error('[Detail] editAgent 执行失败:', e)
      wx.showToast({ title: '操作失败，请重试', icon: 'none' })
    }
  }
})