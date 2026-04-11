Page({
  data: {
    id: '',
    title: '',
    price: '',
    desc: '',
    images: []
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ id: options.id })
      this.loadHouseData(options.id)
    }
  },

  // 加载房源数据
  loadHouseData(id) {
    // 模拟房源数据
    const houses = [
      {
        id: '0',
        title: '日式风格别墅，带花园',
        price: '880万',
        desc: '豪华日式风格别墅，带私人花园和泳池，环境优美，交通便利。',
        images: [
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20japanese%20style%20villa%20with%20garden%20and%20pool%20luxury&image_size=square',
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20japanese%20style%20villa%20interior%20design%20bright%20spacious%20clean&image_size=square',
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20japanese%20style%20garden%20with%20stone%20and%20water%20feature&image_size=square'
        ]
      },
      {
        id: '1',
        title: '全新楼盘，南北通透',
        price: '280万',
        desc: '新开盘小区，环境优美，配套完善，户型方正，采光充足。',
        images: [
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=new%20modern%20apartment%20building%20construction%20clean%20architecture&image_size=square',
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20living%20room%20interior%20design%20bright%20spacious%20clean&image_size=square',
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20bedroom%20interior%20design%20bright%20clean&image_size=square'
        ]
      },
      {
        id: '2',
        title: '精装一室，交通便利',
        price: '2500元/月',
        desc: '位于地铁口附近，交通便利，配套齐全，拎包入住。',
        images: [
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20rental%20apartment%20interior%20bright%20clean&image_size=square',
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20studio%20apartment%20interior%20design%20bright%20clean&image_size=square',
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20bathroom%20interior%20design%20bright%20clean&image_size=square'
        ]
      },
      {
        id: '3',
        title: '阳光花园，配套完善',
        price: '均价: 25000元/㎡',
        desc: '成熟小区，环境优美，配套完善，交通便利，适合居住。',
        images: [
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20residential%20community%20with%20green%20areas%20clean&image_size=square',
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20community%20amenities%20swimming%20pool%20garden&image_size=square',
          'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20apartment%20interior%20living%20room%20bright%20clean&image_size=square'
        ]
      }
    ]

    const house = houses.find(h => h.id === id) || houses[0]
    this.setData({
      title: house.title,
      price: house.price,
      desc: house.desc,
      images: house.images
    })
  },

  input(e) {
    const key = e.currentTarget.dataset.key
    this.setData({ [key]: e.detail.value })
  },

  chooseImg() {
    wx.chooseImage({
      count: 9,
      success: res => {
        this.setData({ images: res.tempFilePaths })
      }
    })
  },

  submit() {
    const db = wx.cloud.database()

    Promise.all(
      this.data.images.map(file => {
        return wx.cloud.uploadFile({
          cloudPath: 'house/' + Date.now() + '.jpg',
          filePath: file
        })
      })
    ).then(res => {
      const urls = res.map(i => i.fileID)

      if (this.data.id) {
        // 更新房源
        db.collection('houses').doc(this.data.id).update({
          data: {
            title: this.data.title,
            price: this.data.price,
            desc: this.data.desc,
            images: urls,
            updateTime: new Date()
          }
        }).then(() => {
          wx.showToast({ title: '更新成功' })
          wx.navigateBack()
        })
      } else {
        // 新增房源
        db.collection('houses').add({
          data: {
            title: this.data.title,
            price: this.data.price,
            desc: this.data.desc,
            images: urls,
            createTime: new Date()
          }
        }).then(() => {
          wx.showToast({ title: '发布成功' })
          wx.navigateBack()
        })
      }
    })
  }
})